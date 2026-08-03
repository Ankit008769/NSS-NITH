import type { MetadataRoute } from "next";

import { env } from "@/lib/env";

/**
 * robots.txt.
 *
 * `Disallow` is a crawler courtesy, not access control — the admin panel is
 * protected by `requireUser()` on every page and `requireActor()` in every
 * action. This exists so administrative URLs stay out of search results, not to
 * keep anyone out.
 */
export default function robots(): MetadataRoute.Robots {
  const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/nssadmin",
          "/nssadmin/",
          // Uploaded files are public, but indexing raw PDFs above the pages
          // that give them context sends people to a bare download.
          "/media/documents/",
          // A crawler working through every possible query string adds load and
          // produces nothing worth indexing.
          "/search",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
