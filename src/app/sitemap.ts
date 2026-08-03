import type { MetadataRoute } from "next";

import { env } from "@/lib/env";
import {
  getAlbums,
  getEvents,
  getNotices,
  getPages,
  getWings,
} from "@/server/repos";

/**
 * sitemap.xml.
 *
 * Built from the repositories, so it degrades to the snapshot with the rest of
 * the site rather than emptying out when the database is down — an empty sitemap
 * tells a crawler the site has no pages, which is worse than a slightly stale one.
 *
 * Admin routes are absent by construction: nothing under /nssadmin is in any
 * repository. robots.ts disallows them as well.
 */

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/notices", priority: 0.9, changeFrequency: "daily" },
  { path: "/events", priority: 0.8, changeFrequency: "weekly" },
  { path: "/programmes", priority: 0.7, changeFrequency: "monthly" },
  { path: "/programmes/regular", priority: 0.6, changeFrequency: "monthly" },
  { path: "/programmes/special-camping", priority: 0.6, changeFrequency: "monthly" },
  { path: "/gallery", priority: 0.6, changeFrequency: "weekly" },
  { path: "/gallery/videos", priority: 0.4, changeFrequency: "monthly" },
  { path: "/achievements", priority: 0.5, changeFrequency: "monthly" },
  { path: "/reports", priority: 0.6, changeFrequency: "monthly" },
  { path: "/people/coordinators", priority: 0.5, changeFrequency: "monthly" },
  { path: "/people/council", priority: 0.5, changeFrequency: "monthly" },
  { path: "/people/volunteers", priority: 0.4, changeFrequency: "monthly" },
  { path: "/people/alumni", priority: 0.3, changeFrequency: "yearly" },
  { path: "/about/nss", priority: 0.6, changeFrequency: "yearly" },
  { path: "/about/unit", priority: 0.6, changeFrequency: "yearly" },
  { path: "/about/structure", priority: 0.4, changeFrequency: "yearly" },
  { path: "/about/constitution", priority: 0.3, changeFrequency: "yearly" },
  { path: "/join", priority: 0.8, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/feedback", priority: 0.4, changeFrequency: "yearly" },
  { path: "/faqs", priority: 0.5, changeFrequency: "monthly" },
  { path: "/help", priority: 0.3, changeFrequency: "yearly" },
  { path: "/sitemap", priority: 0.3, changeFrequency: "monthly" },
  { path: "/archive", priority: 0.3, changeFrequency: "monthly" },
  { path: "/accessibility-statement", priority: 0.4, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const now = new Date();

  const [notices, events, wings, albums, pages] = await Promise.all([
    getNotices(),
    getEvents(),
    getWings(),
    getAlbums(),
    getPages(),
  ]);

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${base}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  for (const notice of notices) {
    entries.push({
      url: `${base}/notices/${notice.slug}`,
      lastModified: new Date(notice.publishedAt),
      changeFrequency: "yearly",
      priority: 0.7,
    });
  }

  for (const event of events) {
    entries.push({
      url: `${base}/events/${event.slug}`,
      lastModified: new Date(event.startAt),
      changeFrequency: "yearly",
      priority: 0.6,
    });
  }

  for (const wing of wings) {
    entries.push({
      url: `${base}/programmes/${wing.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const album of albums) {
    entries.push({
      url: `${base}/gallery/${album.slug}`,
      lastModified: new Date(album.date),
      changeFrequency: "yearly",
      priority: 0.4,
    });
  }

  // CMS pages. `/sitemap` and the statutory pages already appear above where they
  // have a fixed route, so duplicates are filtered rather than emitted twice.
  const seen = new Set(entries.map((e) => e.url));
  for (const page of pages) {
    const url = `${base}/${page.slug}`;
    if (seen.has(url)) continue;
    entries.push({
      url,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    });
  }

  return entries;
}
