import "server-only";

import { cache } from "react";

import { fromSource } from "./base";

/**
 * Site search.
 *
 * Postgres full-text when the database is available, ranked across notices,
 * events, pages, documents, people and wings; a substring scan over the snapshot
 * when it is not. Both paths return the same shape, so the page does not care
 * which one ran.
 *
 * `websearch_to_tsquery` is used rather than `to_tsquery`: it accepts what people
 * actually type — bare words, "quoted phrases", `or`, `-excluded` — and, unlike
 * `to_tsquery`, it does not raise a syntax error on input it cannot parse. A
 * search box that 500s on an apostrophe is not a search box.
 */

export type SearchResult = {
  title: string;
  href: string;
  kind: string;
  meta?: string;
};

type Row = {
  title: string;
  href: string;
  kind: string;
  meta: string | null;
  rank: number;
};

const MIN_QUERY_LENGTH = 2;
const LIMIT = 60;

export const searchContent = cache(
  async (rawQuery: string): Promise<SearchResult[]> => {
    const query = rawQuery.trim();
    if (query.length < MIN_QUERY_LENGTH) return [];

    return fromSource(
      async (db) => {
        // One UNION so ranking is comparable across content types and the
        // database does the sorting — six separate queries merged in JS would
        // rank each type against itself and interleave them arbitrarily.
        const rows = await db.$queryRaw<Row[]>`
          WITH q AS (SELECT websearch_to_tsquery('english', ${query}) AS tsq)
          SELECT * FROM (
            SELECT
              n.title,
              '/notices/' || n.slug AS href,
              'Notice' AS kind,
              n.summary AS meta,
              ts_rank(
                to_tsvector('english',
                  coalesce(n.title, '') || ' ' || coalesce(n.summary, '') || ' ' ||
                  nss_text_array_join(n.body)),
                q.tsq
              ) * 1.2 AS rank
            FROM "Notice" n, q
            WHERE n.status = 'PUBLISHED'
              AND (n."publishAt" IS NULL OR n."publishAt" <= now())
              AND (n."expireAt" IS NULL OR n."expireAt" > now())
              AND to_tsvector('english',
                    coalesce(n.title, '') || ' ' || coalesce(n.summary, '') || ' ' ||
                    nss_text_array_join(n.body)) @@ q.tsq

            UNION ALL
            SELECT
              e.title,
              '/events/' || e.slug,
              'Event',
              e.summary,
              ts_rank(
                to_tsvector('english',
                  coalesce(e.title, '') || ' ' || coalesce(e.summary, '') || ' ' ||
                  coalesce(e.venue, '') || ' ' || nss_text_array_join(e.body)),
                q.tsq
              )
            FROM "Event" e, q
            WHERE e.status = 'PUBLISHED'
              AND to_tsvector('english',
                    coalesce(e.title, '') || ' ' || coalesce(e.summary, '') || ' ' ||
                    coalesce(e.venue, '') || ' ' || nss_text_array_join(e.body)) @@ q.tsq

            UNION ALL
            SELECT
              p.title,
              '/' || p.slug,
              'Page',
              p."seoDescription",
              ts_rank(
                to_tsvector('english', coalesce(p.title, '')) ||
                jsonb_to_tsvector('english', p.blocks, '["string"]'),
                q.tsq
              )
            FROM "Page" p, q
            WHERE p.status = 'PUBLISHED'
              AND (to_tsvector('english', coalesce(p.title, '')) ||
                   jsonb_to_tsvector('english', p.blocks, '["string"]')) @@ q.tsq

            UNION ALL
            SELECT
              d.title,
              d."fileUrl",
              'Document',
              coalesce(d.year::text, ''),
              ts_rank(to_tsvector('english', coalesce(d.title, '')), q.tsq)
            FROM "Document" d, q
            WHERE d.status = 'PUBLISHED'
              AND to_tsvector('english', coalesce(d.title, '')) @@ q.tsq

            UNION ALL
            SELECT
              w.name,
              '/programmes/' || w.slug,
              'Programme',
              w.tagline,
              ts_rank(
                to_tsvector('english',
                  coalesce(w.name, '') || ' ' || coalesce(w.tagline, '') || ' ' ||
                  nss_text_array_join(w.description)),
                q.tsq
              )
            FROM "Wing" w, q
            WHERE w."isActive" = true
              AND to_tsvector('english',
                    coalesce(w.name, '') || ' ' || coalesce(w.tagline, '') || ' ' ||
                    nss_text_array_join(w.description)) @@ q.tsq

            UNION ALL
            SELECT
              pe.name,
              CASE pe.role
                WHEN 'COORDINATOR' THEN '/people/coordinators'
                WHEN 'PROGRAMME_OFFICER' THEN '/people/coordinators'
                WHEN 'COUNCIL' THEN '/people/council'
                WHEN 'ALUMNI' THEN '/people/alumni'
                ELSE '/people/volunteers'
              END,
              'Person',
              pe.designation,
              ts_rank(
                to_tsvector('english',
                  coalesce(pe.name, '') || ' ' || coalesce(pe.designation, '') || ' ' ||
                  coalesce(pe.department, '')),
                q.tsq
              )
            FROM "Person" pe, q
            WHERE pe."isPublic" = true
              AND to_tsvector('english',
                    coalesce(pe.name, '') || ' ' || coalesce(pe.designation, '') || ' ' ||
                    coalesce(pe.department, '')) @@ q.tsq
          ) results
          ORDER BY rank DESC, title ASC
          LIMIT ${LIMIT}
        `;

        return rows.map((r) => ({
          title: r.title,
          href: r.href,
          kind: r.kind,
          ...(r.meta ? { meta: r.meta } : {}),
        }));
      },

      // Snapshot path: a plain substring scan. Less clever, but the site is
      // already degraded at this point and a working search box matters more
      // than ranking quality.
      (snapshot) => {
        const q = query.toLowerCase();
        const hit = (...fields: (string | undefined)[]) =>
          fields.some((f) => f?.toLowerCase().includes(q));

        return [
          ...snapshot.notices
            .filter((n) => hit(n.title, n.summary, n.category))
            .map((n) => ({
              title: n.title,
              href: `/notices/${n.slug}`,
              kind: "Notice",
              meta: n.summary,
            })),
          ...snapshot.events
            .filter((e) => hit(e.title, e.summary, e.venue))
            .map((e) => ({
              title: e.title,
              href: `/events/${e.slug}`,
              kind: "Event",
              meta: e.summary,
            })),
          ...snapshot.pages
            .filter((p) => hit(p.title, p.seoDescription))
            .map((p) => ({ title: p.title, href: `/${p.slug}`, kind: "Page" })),
          ...snapshot.wings
            .filter((w) => hit(w.name, w.tagline))
            .map((w) => ({
              title: w.name,
              href: `/programmes/${w.slug}`,
              kind: "Programme",
              meta: w.tagline,
            })),
          ...snapshot.documents
            .filter((d) => hit(d.title))
            .map((d) => ({ title: d.title, href: d.href, kind: "Document" })),
        ].slice(0, LIMIT);
      },
    );
  },
);
