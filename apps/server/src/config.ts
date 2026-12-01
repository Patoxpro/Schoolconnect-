import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1).default("postgresql://schoolconnect:schoolconnect@127.0.0.1:5432/schoolconnect"),
  CORS_ORIGINS: z.string().default(""),
  JWT_ACCESS_SECRET: z.string().min(32).default("development-access-secret-change-me-32"),
  TURN_SHARED_SECRET: z.string().min(32).default("development-turn-secret-change-me-32"),
  COOKIE_SECRET: z.string().min(32).default("development-cookie-secret-change-me-32"),
  FIRST_ADMIN_USERNAME: z.string().min(1).default("admin"),
  FIRST_ADMIN_PASSWORD: z.string().min(12).optional()
});

export const config = schema.parse({
  ...process.env,
  CORS_ORIGINS: process.env.CORS_ORIGINS ?? ""
});

const weakSecrets = ["replace-me", "change-me", "replace-with-at-least-32-random-characters"];
for (const value of [config.JWT_ACCESS_SECRET, config.TURN_SHARED_SECRET, config.COOKIE_SECRET]) {
  if (config.NODE_ENV === "production" && (weakSecrets.includes(value) || value.length < 32)) {
    throw new Error("Production secrets must be unique, random values of at least 32 characters");
  }
}

export const corsOrigins = config.CORS_ORIGINS
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
