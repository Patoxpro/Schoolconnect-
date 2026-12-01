import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.FIRST_ADMIN_USERNAME ?? "admin";
  const password = process.env.FIRST_ADMIN_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error("FIRST_ADMIN_PASSWORD must be at least 12 characters");
  }
  await prisma.user.upsert({
    where: { username },
    update: {},
    create: {
      username,
      passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
      role: "admin",
      displayName: "School Administrator",
      status: "pending"
    }
  });
  await prisma.setting.createMany({
    data: [
      { key: "location_visibility", value: "all_authenticated" },
      { key: "school_hours", value: { timezone: "Africa/Kigali", start: "06:00", end: "18:00" } },
      { key: "location_ttl_seconds", value: 300 },
      { key: "min_confidence", value: 0.8 },
      { key: "message_retention_days", value: 365 }
    ],
    skipDuplicates: true
  });
}

main().finally(() => prisma.$disconnect());
