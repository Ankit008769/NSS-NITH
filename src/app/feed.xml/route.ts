import { env } from "@/lib/env";
import { siteConfig } from "@/lib/site-config";
import { getNotices } from "@/server/repos";

/**
 * RSS 2.0 feed of notices.
 *
 * Students and staff who follow a unit's notices generally do not revisit the
 * website daily; a feed lets them subscribe once. It also gives the institute's
 * own site a way to pull NSS notices without scraping.
 */

export const revalidate = 900;

/** Escapes text for XML. Titles routinely contain `&`, and quotes break attributes. */
function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(): Promise<Response> {
  const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const notices = (await getNotices()).slice(0, 40);

  const items = notices
    .map((notice) => {
      const url = `${base}/notices/${notice.slug}`;
      return `    <item>
      <title>${xml(notice.title)}</title>
      <link>${xml(url)}</link>
      <guid isPermaLink="true">${xml(url)}</guid>
      <pubDate>${new Date(notice.publishedAt).toUTCString()}</pubDate>
      <category>${xml(notice.category)}</category>
      <description>${xml(notice.summary)}</description>
    </item>`;
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${siteConfig.name}, ${siteConfig.institute} — Notices`)}</title>
    <link>${xml(`${base}/notices`)}</link>
    <description>${xml("Announcements and circulars from the NSS unit at NIT Hamirpur.")}</description>
    <language>en-IN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${xml(`${base}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=900, s-maxage=900",
    },
  });
}
