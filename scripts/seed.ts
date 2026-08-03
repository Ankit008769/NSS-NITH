import {
  achievements,
  albums,
  documents,
  events,
  faqs,
  heroSlides,
  notices,
  people,
  stats,
  wings,
} from "../src/content/fixtures";
import type { DocumentCategory, MediaRef, PersonRole } from "../src/content/types";
import type {
  DocCategory,
  NoticeCategory,
  PersonRole as DbPersonRole,
} from "../src/generated/prisma/enums";

import { createScriptClient } from "./db-client";

/**
 * Seeds the database from the Phase 2 fixtures.
 *
 * The fixtures are still the canonical placeholder content — this script does
 * not invent anything new. It is destructive by design: `pnpm db:seed` resets
 * the local database to a known state. It refuses to run against a non-local
 * database unless SEED_ALLOW_REMOTE=1 is set, because "I ran the seed against
 * production" is a mistake worth engineering against.
 */

const db = createScriptClient();

const NOTICE_CATEGORY: Record<string, NoticeCategory> = {
  General: "GENERAL",
  Recruitment: "RECRUITMENT",
  Camp: "CAMP",
  Event: "EVENT",
  Result: "RESULT",
  Circular: "CIRCULAR",
  Urgent: "URGENT",
};

const DOC_CATEGORY: Record<DocumentCategory, DocCategory> = {
  "Annual Report": "ANNUAL_REPORT",
  "Camp Report": "CAMP_REPORT",
  Circular: "CIRCULAR",
  Form: "FORM",
  Constitution: "CONSTITUTION",
  Magazine: "MAGAZINE",
};

const PERSON_ROLE: Record<PersonRole, DbPersonRole> = {
  coordinator: "COORDINATOR",
  "programme-officer": "PROGRAMME_OFFICER",
  council: "COUNCIL",
  volunteer: "VOLUNTEER",
  alumni: "ALUMNI",
};

function assertLocalDatabase(): void {
  const url = process.env["DATABASE_URL"] ?? "";
  const isLocal = /@(localhost|127\.0\.0\.1|host\.docker\.internal)[:/]/.test(url);
  if (!isLocal && process.env["SEED_ALLOW_REMOTE"] !== "1") {
    console.error(
      "Refusing to seed a non-local database — this script deletes all content.\n" +
        "Set SEED_ALLOW_REMOTE=1 if that is genuinely what you want.",
    );
    process.exit(1);
  }
}

/** Creates the Media row that backs a placeholder slot. */
async function createMedia(ref: MediaRef): Promise<string> {
  const row = await db.media.create({
    data: { alt: ref.alt, label: ref.label ?? null },
  });
  return row.id;
}

async function clear(): Promise<void> {
  // Child rows first; the schema cascades, but being explicit keeps the order
  // obvious to whoever adds a model next.
  await db.albumItem.deleteMany();
  await db.attachment.deleteMany();
  await db.event.deleteMany();
  await db.album.deleteMany();
  await db.document.deleteMany();
  await db.notice.deleteMany();
  await db.person.deleteMany();
  await db.wing.deleteMany();
  await db.heroSlide.deleteMany();
  await db.statCounter.deleteMany();
  await db.achievement.deleteMany();
  await db.faq.deleteMany();
  await db.importantLink.deleteMany();
  await db.media.deleteMany();
}

async function main(): Promise<void> {
  assertLocalDatabase();
  console.log("Seeding from Phase 2 fixtures…");
  await clear();

  // --- Wings -------------------------------------------------------------
  const wingIds = new Map<string, string>();
  for (const [i, w] of wings.entries()) {
    const row = await db.wing.create({
      data: {
        slug: w.slug,
        name: w.name,
        tagline: w.tagline,
        description: w.description,
        objectives: w.objectives,
        iconPath: w.iconPath,
        order: i,
      },
    });
    wingIds.set(w.slug, row.id);
  }

  // --- Documents ---------------------------------------------------------
  const documentIdByHref = new Map<string, string>();
  for (const d of documents) {
    const row = await db.document.create({
      data: {
        title: d.title,
        category: DOC_CATEGORY[d.category],
        year: d.year ?? null,
        fileUrl: d.href,
        bytes: d.bytes,
        pages: d.pages ?? null,
        status: "PUBLISHED",
      },
    });
    // Fixture hrefs are all "#", so key on title to keep the map useful.
    documentIdByHref.set(`${d.title}::${d.href}`, row.id);
  }

  // --- Albums ------------------------------------------------------------
  const albumIds = new Map<string, string>();
  for (const a of albums) {
    const row = await db.album.create({
      data: {
        slug: a.slug,
        title: a.title,
        date: new Date(a.date),
        description: a.description ?? null,
        status: "PUBLISHED",
      },
    });
    albumIds.set(a.slug, row.id);

    for (const [order, item] of a.items.entries()) {
      const mediaId = await createMedia(item);
      await db.albumItem.create({
        data: { albumId: row.id, mediaId, order },
      });
    }
  }

  // --- Events ------------------------------------------------------------
  for (const e of events) {
    let reportId: string | null = null;
    if (e.report) {
      const key = `${e.report.title}::${e.report.href}`;
      reportId =
        documentIdByHref.get(key) ??
        (
          await db.document.create({
            data: {
              title: e.report.title,
              category: "CAMP_REPORT",
              fileUrl: e.report.href,
              bytes: e.report.bytes,
              pages: e.report.pages ?? null,
              status: "PUBLISHED",
            },
          })
        ).id;
      documentIdByHref.set(key, reportId);
    }

    await db.event.create({
      data: {
        slug: e.slug,
        title: e.title,
        summary: e.summary,
        body: e.body,
        wingId: wingIds.get(e.wing) ?? null,
        startAt: new Date(e.startAt),
        endAt: e.endAt ? new Date(e.endAt) : null,
        venue: e.venue,
        isAllDay: e.isAllDay ?? false,
        registrationUrl: e.registrationUrl ?? null,
        registrationDeadline: e.registrationDeadline
          ? new Date(e.registrationDeadline)
          : null,
        coverMediaId: await createMedia(e.cover),
        albumId: e.albumSlug ? (albumIds.get(e.albumSlug) ?? null) : null,
        reportId,
        volunteersCount: e.volunteersCount ?? null,
        beneficiaries: e.beneficiaries ?? null,
        status: "PUBLISHED",
      },
    });
  }

  // --- Notices -----------------------------------------------------------
  for (const n of notices) {
    await db.notice.create({
      data: {
        slug: n.slug,
        title: n.title,
        summary: n.summary,
        body: n.body,
        category: NOTICE_CATEGORY[n.category] ?? "GENERAL",
        isPinned: n.isPinned ?? false,
        session: n.session ?? null,
        status: "PUBLISHED",
        publishAt: new Date(n.publishedAt),
        attachments: n.attachments?.length
          ? {
              create: n.attachments.map((a, order) => ({
                title: a.title,
                fileUrl: a.href,
                bytes: a.bytes,
                pages: a.pages ?? null,
                order,
              })),
            }
          : undefined,
      },
    });
  }

  // --- People ------------------------------------------------------------
  for (const p of people) {
    await db.person.create({
      data: {
        name: p.name,
        role: PERSON_ROLE[p.role],
        designation: p.designation,
        department: p.department ?? null,
        session: p.session ?? null,
        unit: p.unit ?? null,
        branch: p.branch ?? null,
        order: p.order,
        isPublic: true,
        showContact: false,
        photoId: await createMedia(p.photo),
      },
    });
  }

  // --- Home page chrome --------------------------------------------------
  for (const [order, h] of heroSlides.entries()) {
    await db.heroSlide.create({
      data: {
        headline: h.headline,
        subhead: h.subhead,
        ctaLabel: h.ctaLabel ?? null,
        ctaHref: h.ctaHref ?? null,
        order,
        mediaId: await createMedia(h.media),
      },
    });
  }

  await db.statCounter.createMany({
    data: stats.map((s, order) => ({
      label: s.label,
      value: s.value,
      suffix: s.suffix ?? null,
      iconPath: s.iconPath,
      order,
    })),
  });

  for (const [order, a] of achievements.entries()) {
    await db.achievement.create({
      data: {
        title: a.title,
        description: a.description,
        date: a.date ? new Date(a.date) : null,
        order,
        mediaId: await createMedia(a.media),
      },
    });
  }

  await db.faq.createMany({
    data: faqs.map((f, order) => ({
      question: f.question,
      answer: f.answer,
      order,
    })),
  });

  const counts = {
    wings: await db.wing.count(),
    notices: await db.notice.count(),
    events: await db.event.count(),
    people: await db.person.count(),
    albums: await db.album.count(),
    albumItems: await db.albumItem.count(),
    documents: await db.document.count(),
    achievements: await db.achievement.count(),
    heroSlides: await db.heroSlide.count(),
    stats: await db.statCounter.count(),
    faqs: await db.faq.count(),
    media: await db.media.count(),
  };
  console.log("Seeded:", counts);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void db.$disconnect();
  });
