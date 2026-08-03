import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { env, hasDatabase } from "@/lib/env";

/**
 * Prisma client singleton.
 *
 * Prisma 7 requires a driver adapter for SQL databases — there is no native
 * query engine binary any more. See .agents/skills/prisma-upgrade-v7/.
 *
 * This module is the *only* place in the codebase that constructs a Prisma
 * client. Everything else goes through src/server/repos/.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: env.DATABASE_URL,
    // A page render must not hang on a dead database — fail fast so the
    // repository layer can fall back to the snapshot within the request.
    connectionTimeoutMillis: 4000,
    max: 10,
    idleTimeoutMillis: 30_000,
  });

  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

/**
 * Null when no DATABASE_URL is configured. That is a supported mode, not an
 * error: the site runs off the checked-in snapshot instead.
 */
export const prisma: PrismaClient | null = hasDatabase
  ? (globalForPrisma.prisma ?? createClient())
  : null;

if (env.NODE_ENV !== "production" && prisma) {
  globalForPrisma.prisma = prisma;
}

/** Narrows `prisma` for callers that have already checked the content source. */
export function requireDb(): PrismaClient {
  if (!prisma) {
    throw new Error(
      "Database is not configured. Set DATABASE_URL — see .env.example.",
    );
  }
  return prisma;
}
