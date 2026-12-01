import crypto from "node:crypto";
import express, { type Request } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import pino from "pino";
import { pinoHttp } from "pino-http";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { PrismaClient } from "@prisma/client";
import { corsOrigins } from "./config.js";
import { messagingPolicy } from "./policy.js";
import {
  createRefreshToken,
  hashPassword,
  hashRefreshToken,
  loginSchema,
  signAccessToken,
  verifyPassword
} from "./auth.js";
import { clearLoginFailures, isLoginBlocked, recordLoginFailure } from "./lockout.js";
import { apiError, errorHandler } from "./errors.js";
import { requireAuth, requireRole, type AuthenticatedRequest } from "./rbac.js";

export type ErrorPayload = {
  error: { code: string; message: string; details?: unknown };
};

export function createApp() {
  const app = express();
  const prisma = new PrismaClient();
  const logger = pino({
    redact: ["req.headers.authorization", "*.password", "*.token", "*.body", "*.location"]
  });
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: corsOrigins, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(pinoHttp({
    logger,
    genReqId: (req) => req.headers["x-request-id"]?.toString() ?? crypto.randomUUID()
  }));

  app.get("/healthz", (_req, res) => res.json({ status: "ok" }));
  app.get("/readyz", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ready" });
    } catch {
      apiError(res, 503, "NOT_READY", "Database is unreachable");
    }
  });

  const loginLimiter = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false });

  app.post("/api/v1/auth/login", loginLimiter, async (req, res) => {
    const input = loginSchema.parse(req.body);
    const ip = req.ip ?? "unknown";
    if (isLoginBlocked(input.username, ip)) {
      apiError(res, 429, "LOCKED", "Account or IP is temporarily locked");
      return;
    }
    const user = await prisma.user.findUnique({ where: { username: input.username } });
    const valid = user?.status === "active" && await verifyPassword(user.passwordHash, input.password);
    if (!valid || !user) {
      recordLoginFailure(input.username, ip);
      apiError(res, 401, "INVALID_CREDENTIALS", "Username or password is incorrect");
      return;
    }
    clearLoginFailures(input.username, ip);
    const refreshToken = createRefreshToken();
    const familyId = crypto.randomUUID();
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        familyId,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        userAgent: req.get("user-agent") ?? null
      }
    });
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/v1/auth",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });
    res.json({
      accessToken: signAccessToken({ sub: user.id, role: user.role }),
      user: { id: user.id, username: user.username, role: user.role, status: user.status, displayName: user.displayName, locale: user.locale }
    });
  });

  app.post("/api/v1/auth/refresh", async (req, res) => {
    const refreshToken = (req as Request & { cookies?: Record<string, string> }).cookies?.refresh_token;
    if (!refreshToken) {
      apiError(res, 401, "REFRESH_REQUIRED", "Refresh token is required");
      return;
    }
    const record = await prisma.refreshToken.findUnique({ where: { tokenHash: hashRefreshToken(refreshToken) } });
    if (!record || record.revokedAt || record.expiresAt <= new Date()) {
      if (record?.familyId) {
        await prisma.refreshToken.updateMany({ where: { familyId: record.familyId }, data: { revokedAt: new Date() } });
      }
      apiError(res, 401, "REFRESH_REUSED", "Refresh token is invalid or has been reused");
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: record.userId } });
    if (!user || user.status !== "active") {
      apiError(res, 401, "ACCOUNT_DISABLED", "Account is not active");
      return;
    }
    await prisma.refreshToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });
    const replacement = createRefreshToken();
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        familyId: record.familyId,
        tokenHash: hashRefreshToken(replacement),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        userAgent: req.get("user-agent") ?? null
      }
    });
    res.cookie("refresh_token", replacement, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/v1/auth",
      maxAge: 30 * 24 * 60 * 60 * 1000
    });
    res.json({ accessToken: signAccessToken({ sub: user.id, role: user.role }) });
  });

  app.post("/api/v1/auth/logout", requireAuth, async (req: AuthenticatedRequest, res) => {
    const refreshToken = (req as Request & { cookies?: Record<string, string> }).cookies?.refresh_token;
    if (refreshToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashRefreshToken(refreshToken) },
        data: { revokedAt: new Date() }
      });
    }
    res.clearCookie("refresh_token", { path: "/api/v1/auth" });
    res.status(204).send();
  });

  app.get("/api/v1/auth/me", requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!req.auth) {
      apiError(res, 401, "UNAUTHENTICATED", "Authentication required");
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: req.auth.sub } });
    if (!user) {
      apiError(res, 404, "USER_NOT_FOUND", "User not found");
      return;
    }
    res.json({ id: user.id, username: user.username, role: user.role, displayName: user.displayName, locale: user.locale, status: user.status });
  });

  app.post("/api/v1/auth/change-password", requireAuth, async (req: AuthenticatedRequest, res) => {
    const input = z.object({ currentPassword: z.string().min(12), newPassword: z.string().min(12).max(1024) }).parse(req.body);
    if (!req.auth) {
      apiError(res, 401, "UNAUTHENTICATED", "Authentication required");
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: req.auth.sub } });
    if (!user || !await verifyPassword(user.passwordHash, input.currentPassword)) {
      apiError(res, 401, "INVALID_PASSWORD", "Current password is incorrect");
      return;
    }
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(input.newPassword), status: "active" } });
    await prisma.refreshToken.updateMany({ where: { userId: user.id }, data: { revokedAt: new Date() } });
    res.status(204).send();
  });

  app.get("/api/v1/admin/users", requireAuth, requireRole("admin"), async (_req, res) => {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, email: true, role: true, displayName: true, locale: true, status: true, createdAt: true, lastLoginAt: true },
      orderBy: { createdAt: "desc" }
    });
    res.json({ data: users, nextCursor: null });
  });

  app.post("/api/v1/policy/check", (req, res) => {
    res.json(messagingPolicy(req.body));
  });

  app.use(errorHandler);
  return app;
}
