import "server-only";

import type { SiteContent } from "@/content/schema";
import type { PrismaClient } from "@/generated/prisma/client";

import { getContentSource, loadSnapshot } from "../content-source";
import { prisma } from "../db";

/**
 * The one place the fallback decision is implemented.
 *
 * Every repository reads through this: try the database, and on *any* failure
 * serve the snapshot instead. A visitor looking up an exam notice does not care
 * why the database is unhappy; they care that the page renders.
 *
 * The error is logged, not swallowed silently — a degraded site that nobody
 * notices is its own kind of outage.
 */
export async function fromSource<T>(
  fromDb: (db: PrismaClient) => Promise<T>,
  fromSnapshot: (snapshot: SiteContent) => T,
): Promise<T> {
  if ((await getContentSource()) === "database" && prisma) {
    try {
      return await fromDb(prisma);
    } catch (error) {
      console.error("[content] query failed, serving snapshot:", error);
    }
  }
  return fromSnapshot(await loadSnapshot());
}
