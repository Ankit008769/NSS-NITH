import { z } from "zod";

import type {
  Achievement,
  Album,
  Attachment,
  DocumentItem,
  EventItem,
  Faq,
  HeroSlide,
  MediaRef,
  Notice,
  Person,
  SitePage,
  StatCounter,
  Wing,
} from "./types";

/**
 * Runtime schemas for the offline content snapshot.
 *
 * `content/fallback/site-content.json` is read from disk when the database is
 * unavailable. That is a system boundary, so it is parsed rather than trusted —
 * a snapshot that has been hand-edited into an invalid shape must fail loudly at
 * load rather than render a broken page.
 *
 * Each schema is annotated `z.ZodType<T>` against the hand-written type in
 * ./types.ts. If the two ever drift, this file stops compiling.
 */

const isoDate = z.iso.datetime({ offset: true }).or(z.iso.date());

export const mediaRefSchema: z.ZodType<MediaRef> = z.object({
  alt: z.string().min(1, "alt text is required for every media slot"),
  label: z.string().optional(),
});

export const attachmentSchema: z.ZodType<Attachment> = z.object({
  title: z.string().min(1),
  href: z.string().min(1),
  bytes: z.number().int().nonnegative(),
  pages: z.number().int().positive().optional(),
});

export const noticeSchema: z.ZodType<Notice> = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string(),
  body: z.array(z.string()),
  category: z.enum([
    "General",
    "Recruitment",
    "Camp",
    "Event",
    "Result",
    "Circular",
    "Urgent",
  ]),
  publishedAt: isoDate,
  isPinned: z.boolean().optional(),
  session: z.string().optional(),
  attachments: z.array(attachmentSchema).optional(),
});

export const eventSchema: z.ZodType<EventItem> = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string(),
  body: z.array(z.string()),
  wing: z.string(),
  startAt: isoDate,
  endAt: isoDate.optional(),
  venue: z.string(),
  isAllDay: z.boolean().optional(),
  registrationUrl: z.string().optional(),
  registrationDeadline: isoDate.optional(),
  cover: mediaRefSchema,
  volunteersCount: z.number().int().nonnegative().optional(),
  beneficiaries: z.number().int().nonnegative().optional(),
  albumSlug: z.string().optional(),
  report: attachmentSchema.optional(),
});

export const wingSchema: z.ZodType<Wing> = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string(),
  description: z.array(z.string()),
  objectives: z.array(z.string()),
  iconPath: z.string().min(1),
});

export const personSchema: z.ZodType<Person> = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.enum([
    "coordinator",
    "programme-officer",
    "council",
    "volunteer",
    "alumni",
  ]),
  designation: z.string(),
  department: z.string().optional(),
  session: z.string().optional(),
  unit: z.string().optional(),
  branch: z.string().optional(),
  photo: mediaRefSchema,
  order: z.number().int(),
});

export const albumSchema: z.ZodType<Album> = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  date: isoDate,
  description: z.string().optional(),
  eventSlug: z.string().optional(),
  items: z.array(mediaRefSchema),
});

export const documentSchema: z.ZodType<DocumentItem> = z.object({
  title: z.string().min(1),
  category: z.enum([
    "Annual Report",
    "Camp Report",
    "Circular",
    "Form",
    "Constitution",
    "Magazine",
  ]),
  year: z.number().int().optional(),
  href: z.string().min(1),
  bytes: z.number().int().nonnegative(),
  pages: z.number().int().positive().optional(),
});

export const achievementSchema: z.ZodType<Achievement> = z.object({
  title: z.string().min(1),
  description: z.string(),
  date: isoDate.optional(),
  media: mediaRefSchema,
});

export const statCounterSchema: z.ZodType<StatCounter> = z.object({
  label: z.string().min(1),
  value: z.number().int().nonnegative(),
  suffix: z.string().optional(),
  iconPath: z.string().min(1),
});

export const heroSlideSchema: z.ZodType<HeroSlide> = z.object({
  headline: z.string().min(1),
  subhead: z.string(),
  ctaLabel: z.string().optional(),
  ctaHref: z.string().optional(),
  media: mediaRefSchema,
});

export const faqSchema: z.ZodType<Faq> = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const sitePageSchema: z.ZodType<SitePage> = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  // Blocks are re-validated by the block schema when they are rendered; here we
  // only need them to survive the JSON round trip.
  blocks: z.array(z.unknown()),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

/** The whole public site, as one serialisable document. */
export const siteContentSchema = z.object({
  /** When the snapshot was exported from the database. Drives the staleness note. */
  generatedAt: isoDate,
  heroSlides: z.array(heroSlideSchema),
  stats: z.array(statCounterSchema),
  wings: z.array(wingSchema),
  notices: z.array(noticeSchema),
  events: z.array(eventSchema),
  people: z.array(personSchema),
  albums: z.array(albumSchema),
  documents: z.array(documentSchema),
  achievements: z.array(achievementSchema),
  faqs: z.array(faqSchema),
  pages: z.array(sitePageSchema),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
