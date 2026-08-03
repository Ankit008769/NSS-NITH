import "server-only";

import { cache } from "react";

import type { Album } from "@/content/types";

import { fromSource } from "./base";
import { toAlbum } from "./mappers";
import { albumInclude, PUBLIC_STATUS } from "./queries";

export const getAlbums = cache(async (): Promise<Album[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.album.findMany({
        where: PUBLIC_STATUS,
        include: albumInclude,
        orderBy: { date: "desc" },
      });
      return rows.map(toAlbum);
    },
    (snapshot) =>
      [...snapshot.albums].sort((a, b) => +new Date(b.date) - +new Date(a.date)),
  );
});

export const getAlbum = cache(async (slug: string): Promise<Album | null> => {
  return fromSource(
    async (db) => {
      const row = await db.album.findFirst({
        where: { slug, ...PUBLIC_STATUS },
        include: albumInclude,
      });
      return row ? toAlbum(row) : null;
    },
    (snapshot) => snapshot.albums.find((a) => a.slug === slug) ?? null,
  );
});
