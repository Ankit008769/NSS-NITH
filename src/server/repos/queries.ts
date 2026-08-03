// Query fragments shared by the live repositories and scripts/export-fallback.ts.
//
// Not `server-only` — these are inert objects, no client and no I/O. Keeping the
// visibility rules in one place is what guarantees the offline snapshot contains
// exactly the rows the live site would have shown: an unpublished notice must not
// leak into content/fallback/site-content.json.

/** Only PUBLISHED rows are ever visible to the public site. */
export const PUBLIC_STATUS = { status: "PUBLISHED" } as const;

// `url`, `width` and `height` are null until someone uploads a file. They are
// selected here rather than in each caller so that every media reference on the
// public site can render a real photograph the moment one exists.
const mediaSelect = {
  select: { alt: true, label: true, url: true, width: true, height: true },
} as const;

/**
 * A notice is public when it is PUBLISHED, its publish time has passed and it has
 * not expired. Scheduled publishing therefore needs no cron to *reveal* a notice —
 * the query already respects the clock.
 */
// Not `as const`: Prisma's generated `WhereInput` types take mutable arrays, and
// a readonly tuple is not assignable to them.
export function noticePublicWhere(now: Date) {
  return {
    status: "PUBLISHED" as const,
    OR: [{ publishAt: null }, { publishAt: { lte: now } }],
    AND: [{ OR: [{ expireAt: null }, { expireAt: { gt: now } }] }],
  };
}

export const noticeInclude = {
  attachments: { orderBy: { order: "asc" } },
} as const;

export const noticeOrder = [
  { isPinned: "desc" },
  { publishAt: "desc" },
] as const;

export const eventInclude = {
  wing: { select: { slug: true } },
  cover: mediaSelect,
  album: { select: { slug: true } },
  report: { select: { title: true, fileUrl: true, bytes: true, pages: true } },
} as const;

export const albumInclude = {
  events: { select: { slug: true }, take: 1 },
  cover: mediaSelect,
  items: { orderBy: { order: "asc" }, select: { media: mediaSelect } },
} as const;

export const personInclude = { photo: mediaSelect } as const;

export const withMedia = { media: mediaSelect } as const;
