import "server-only";

import { cache } from "react";

import type { Notice } from "@/content/types";

import { fromSource } from "./base";
import { toNotice } from "./mappers";
import { noticeInclude, noticeOrder, noticePublicWhere } from "./queries";

/** Pinned first, then newest. Matches the ordering the Phase 2 pages expect. */
export function sortNotices(notices: Notice[]): Notice[] {
  return [...notices].sort((a, b) => {
    if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
    return +new Date(b.publishedAt) - +new Date(a.publishedAt);
  });
}

export const getNotices = cache(async (): Promise<Notice[]> => {
  const now = new Date();
  return fromSource(
    async (db) => {
      const rows = await db.notice.findMany({
        where: noticePublicWhere(now),
        include: noticeInclude,
        orderBy: [...noticeOrder],
      });
      return rows.map(toNotice);
    },
    (snapshot) => sortNotices(snapshot.notices),
  );
});

export const getNotice = cache(async (slug: string): Promise<Notice | null> => {
  const now = new Date();
  return fromSource(
    async (db) => {
      const row = await db.notice.findFirst({
        where: { slug, ...noticePublicWhere(now) },
        include: noticeInclude,
      });
      return row ? toNotice(row) : null;
    },
    (snapshot) => snapshot.notices.find((n) => n.slug === slug) ?? null,
  );
});

/** Homepage strip. */
export async function getLatestNotices(limit: number): Promise<Notice[]> {
  return (await getNotices()).slice(0, limit);
}
