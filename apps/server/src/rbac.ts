import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken, type AccessClaims } from "./auth.js";
import { apiError } from "./errors.js";

export type AuthenticatedRequest = Request & { auth?: AccessClaims };

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    apiError(res, 401, "UNAUTHENTICATED", "Authentication required");
    return;
  }
  try {
    req.auth = verifyAccessToken(header.slice(7));
    next();
  } catch {
    apiError(res, 401, "INVALID_TOKEN", "Access token is invalid or expired");
  }
}

export function requireRole(...roles: AccessClaims["role"][]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      apiError(res, 403, "FORBIDDEN", "Insufficient role");
      return;
    }
    next();
  };
}
