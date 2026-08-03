import "server-only";

import { cache } from "react";

import type { Wing } from "@/content/types";

import { fromSource } from "./base";
import { toWing } from "./mappers";

/**
 * `cache()` dedupes within a single request. That matters here: EventCard looks
 * the wing up per card, and without memoisation a twelve-event listing would
 * issue twelve identical queries.
 */
export const getWings = cache(async (): Promise<Wing[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.wing.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
      });
      return rows.map(toWing);
    },
    (snapshot) => snapshot.wings,
  );
});

export const getWing = cache(async (slug: string): Promise<Wing | null> => {
  return (await getWings()).find((w) => w.slug === slug) ?? null;
});

/** Lookup map for components that resolve a wing slug to its display name. */
export const getWingMap = cache(async (): Promise<Map<string, Wing>> => {
  return new Map((await getWings()).map((w) => [w.slug, w]));
});
