import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export type ApiErrorPayload = {
  error: { code: string; message: string; details?: unknown };
};

export function apiError(
  res: Response<ApiErrorPayload>,
  status: number,
  code: string,
  message: string,
  details?: unknown
) {
  const body: ApiErrorPayload = { error: { code, message, ...(details === undefined ? {} : { details }) } };
  res.status(status).json(body);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response<ApiErrorPayload>,
  _next: NextFunction
) {
  void _next;
  if (err instanceof ZodError) {
    apiError(res, 400, "VALIDATION_ERROR", "Invalid request", err.issues);
    return;
  }
  apiError(res, 500, "INTERNAL_ERROR", "An unexpected error occurred");
}
