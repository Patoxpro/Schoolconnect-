import crypto from "node:crypto";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { config } from "./config.js";

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(128),
  password: z.string().min(12).max(1024)
});

export type AccessClaims = {
  sub: string;
  role: "admin" | "teacher" | "staff" | "student" | "parent";
};

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  return argon2.verify(hash, password);
}

export function hashRefreshToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function signAccessToken(claims: AccessClaims): string {
  return jwt.sign(claims, config.JWT_ACCESS_SECRET, { expiresIn: "15m", issuer: "schoolconnect" });
}

export function verifyAccessToken(token: string): AccessClaims {
  const payload = jwt.verify(token, config.JWT_ACCESS_SECRET, { issuer: "schoolconnect" });
  if (typeof payload === "string") throw new Error("Invalid access token");
  return payload as unknown as AccessClaims;
}

export function createRefreshToken(): string {
  return crypto.randomBytes(48).toString("base64url");
}

export function constantTimeTokenEquals(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
