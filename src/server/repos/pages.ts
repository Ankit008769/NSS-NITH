import "server-only";

import { cache } from "react";

import type { SitePage } from "@/content/types";

import { fromSource } from "./base";

/**
 * Editable standing pages — About, Vision and Mission, and the statutory pages.
 *
 * Read through `fromSource` like everything else, so the About and policy pages
 * still render from the snapshot when the database is unavailable. That matters
 * more here than elsewhere: the accessibility statement and website policies are
 * pages a government site is *required* to serve.
 */
export const getPage = cache(async (slug: string): Promise<SitePage | null> => {
  return fromSource(
    async (db) => {
      const row = await db.page.findFirst({
        where: { slug, status: "PUBLISHED" },
        select: {
          slug: true,
          title: true,
          blocks: true,
          seoTitle: true,
          seoDescription: true,
        },
      });
      if (!row) return null;
      return {
        slug: row.slug,
        title: row.title,
        blocks: Array.isArray(row.blocks) ? row.blocks : [],
        ...(row.seoTitle ? { seoTitle: row.seoTitle } : {}),
        ...(row.seoDescription ? { seoDescription: row.seoDescription } : {}),
      };
    },
    (snapshot) => snapshot.pages.find((p) => p.slug === slug) ?? null,
  );
});

export const getPages = cache(async (): Promise<SitePage[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.page.findMany({
        where: { status: "PUBLISHED" },
        select: {
          slug: true,
          title: true,
          blocks: true,
          seoTitle: true,
          seoDescription: true,
        },
        orderBy: { slug: "asc" },
      });
      return rows.map((row) => ({
        slug: row.slug,
        title: row.title,
        blocks: Array.isArray(row.blocks) ? row.blocks : [],
        ...(row.seoTitle ? { seoTitle: row.seoTitle } : {}),
        ...(row.seoDescription ? { seoDescription: row.seoDescription } : {}),
      }));
    },
    (snapshot) => snapshot.pages,
  );
});
