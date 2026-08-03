import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { siteContentSchema } from "../src/content/schema";
import {
  toAchievement,
  toAlbum,
  toDocument,
  toEvent,
  toHeroSlide,
  toNotice,
  toPerson,
  toStat,
  toWing,
} from "../src/server/repos/mappers";
import {
  albumInclude,
  eventInclude,
  noticeInclude,
  noticeOrder,
  noticePublicWhere,
  personInclude,
  PUBLIC_STATUS,
  withMedia,
} from "../src/server/repos/queries";

import { createScriptClient } from "./db-client";

/**
 * Regenerates content/fallback/site-content.json from the live database.
 *
 * This file is the site's parachute: when Postgres is unreachable the public
 * pages render from it instead of throwing (docs/03-CONTENT-MODEL-AND-ADMIN.md §5).
 *
 * It reuses the repositories' own query fragments and mappers, so the snapshot
 * contains exactly the rows — and exactly the shapes — the live site would have
 * served. Unpublished drafts cannot leak into it by construction.
 *
 * The result is validated against the same Zod schema the runtime uses to read
 * it, so a malformed snapshot fails here rather than in production.
 */

const db = createScriptClient();

async function main(): Promise<void> {
  const now = new Date();

  const [
    heroRows,
    statRows,
    wingRows,
    noticeRows,
    eventRows,
    personRows,
    albumRows,
    documentRows,
    achievementRows,
    faqRows,
  ] = await Promise.all([
    db.heroSlide.findMany({
      where: { isActive: true },
      include: withMedia,
      orderBy: { order: "asc" },
    }),
    db.statCounter.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
    }),
    db.wing.findMany({ where: { isActive: true }, orderBy: { order: "asc" } }),
    db.notice.findMany({
      where: noticePublicWhere(now),
      include: noticeInclude,
      orderBy: [...noticeOrder],
    }),
    db.event.findMany({
      where: PUBLIC_STATUS,
      include: eventInclude,
      orderBy: { startAt: "desc" },
    }),
    db.person.findMany({
      where: { isPublic: true },
      include: personInclude,
      orderBy: [{ role: "asc" }, { order: "asc" }],
    }),
    db.album.findMany({
      where: PUBLIC_STATUS,
      include: albumInclude,
      orderBy: { date: "desc" },
    }),
    db.document.findMany({
      where: PUBLIC_STATUS,
      orderBy: [{ year: "desc" }, { title: "asc" }],
    }),
    db.achievement.findMany({
      where: { isActive: true },
      include: withMedia,
      orderBy: { order: "asc" },
    }),
    db.faq.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      select: { question: true, answer: true },
    }),
  ]);

  const pageRows = (
    await db.page.findMany({
      where: { status: "PUBLISHED" },
      select: {
        slug: true,
        title: true,
        blocks: true,
        seoTitle: true,
        seoDescription: true,
      },
      orderBy: { slug: "asc" },
    })
  ).map((p) => ({
    slug: p.slug,
    title: p.title,
    blocks: Array.isArray(p.blocks) ? p.blocks : [],
    ...(p.seoTitle ? { seoTitle: p.seoTitle } : {}),
    ...(p.seoDescription ? { seoDescription: p.seoDescription } : {}),
  }));

  const snapshot = {
    generatedAt: now.toISOString(),
    heroSlides: heroRows.map(toHeroSlide),
    stats: statRows.map(toStat),
    wings: wingRows.map(toWing),
    notices: noticeRows.map(toNotice),
    events: eventRows.map(toEvent),
    people: personRows.map(toPerson),
    albums: albumRows.map(toAlbum),
    documents: documentRows.map(toDocument),
    achievements: achievementRows.map(toAchievement),
    faqs: faqRows,
    pages: pageRows,
  };

  const parsed = siteContentSchema.safeParse(snapshot);
  if (!parsed.success) {
    console.error(
      "Refusing to write an invalid snapshot:\n",
      JSON.stringify(parsed.error.issues, null, 2),
    );
    process.exit(1);
  }

  const dir = join(process.cwd(), "content", "fallback");
  await mkdir(dir, { recursive: true });
  const file = join(dir, "site-content.json");
  await writeFile(file, `${JSON.stringify(parsed.data, null, 2)}\n`, "utf8");

  console.log(`Wrote ${file}`);
  console.table({
    heroSlides: snapshot.heroSlides.length,
    stats: snapshot.stats.length,
    wings: snapshot.wings.length,
    notices: snapshot.notices.length,
    events: snapshot.events.length,
    people: snapshot.people.length,
    albums: snapshot.albums.length,
    documents: snapshot.documents.length,
    achievements: snapshot.achievements.length,
    pages: snapshot.pages.length,
    faqs: snapshot.faqs.length,
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void db.$disconnect();
  });
