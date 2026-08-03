import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

/**
 * Prisma client for CLI scripts.
 *
 * Deliberately separate from src/server/db.ts: that module is `server-only` and
 * resolves `@/` path aliases, neither of which applies to a plain `tsx` process.
 */
export function createScriptClient(): PrismaClient {
  const url = process.env["DATABASE_URL"];
  if (!url) {
    console.error(
      "DATABASE_URL is not set. Start the local database with `docker compose up -d` " +
        "and copy .env.example to .env.",
    );
    process.exit(1);
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}
