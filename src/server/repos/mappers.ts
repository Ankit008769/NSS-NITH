// Deliberately NOT `server-only`: these are pure row → view-model functions with
// no client, no secrets and no I/O. scripts/export-fallback.ts runs them in a
// plain Node process, and one shared definition is what keeps the exported
// snapshot byte-identical to what the live repositories would have returned.

import type {
  Achievement,
  Album,
  Attachment,
  DocumentCategory,
  DocumentItem,
  EventItem,
  HeroSlide,
  MediaRef,
  Notice,
  NoticeCategory,
  Person,
  PersonRole,
  StatCounter,
  Wing,
} from "@/content/types";
import type {
  DocCategory as PrismaDocCategory,
  NoticeCategory as PrismaNoticeCategory,
  PersonRole as PrismaPersonRole,
} from "@/generated/prisma/enums";

/**
 * Database rows → public content shapes.
 *
 * The public types in src/content/types.ts are the contract page components were
 * built against in Phase 2. Keeping the translation in one place means the
 * storage model can evolve (TipTap bodies, media variants) without touching a
 * single page.
 */

/** Screaming snake enums are a storage detail; the UI uses human labels. */
const NOTICE_CATEGORY: Record<PrismaNoticeCategory, NoticeCategory> = {
  GENERAL: "General",
  RECRUITMENT: "Recruitment",
  CAMP: "Camp",
  EVENT: "Event",
  RESULT: "Result",
  CIRCULAR: "Circular",
  URGENT: "Urgent",
};

const PERSON_ROLE: Record<PrismaPersonRole, PersonRole> = {
  COORDINATOR: "coordinator",
  PROGRAMME_OFFICER: "programme-officer",
  COUNCIL: "council",
  VOLUNTEER: "volunteer",
  ALUMNI: "alumni",
};

const DOC_CATEGORY: Record<PrismaDocCategory, DocumentCategory> = {
  ANNUAL_REPORT: "Annual Report",
  CAMP_REPORT: "Camp Report",
  CIRCULAR: "Circular",
  FORM: "Form",
  CONSTITUTION: "Constitution",
  MAGAZINE: "Magazine",
  // No public bucket for OTHER; it is filed under Circular in listings.
  OTHER: "Circular",
};

export const toNoticeCategory = (v: PrismaNoticeCategory): NoticeCategory =>
  NOTICE_CATEGORY[v];
export const toPersonRole = (v: PrismaPersonRole): PersonRole =>
  PERSON_ROLE[v];
export const toDocCategory = (v: PrismaDocCategory): DocumentCategory =>
  DOC_CATEGORY[v];

export const PERSON_ROLE_TO_DB: Record<PersonRole, PrismaPersonRole> = {
  coordinator: "COORDINATOR",
  "programme-officer": "PROGRAMME_OFFICER",
  council: "COUNCIL",
  volunteer: "VOLUNTEER",
  alumni: "ALUMNI",
};

type MediaRow =
  | {
      alt: string;
      label: string | null;
      url?: string | null;
      width?: number | null;
      height?: number | null;
    }
  | null
  | undefined;

/**
 * A media slot always has alt text. When no Media row is linked yet, the caller
 * supplies a description of the photograph that belongs there — the placeholder
 * still has to announce itself to a screen reader.
 */
export function toMediaRef(media: MediaRow, fallbackAlt: string): MediaRef {
  if (!media) return { alt: fallbackAlt };
  return {
    alt: media.alt,
    ...(media.label ? { label: media.label } : {}),
    ...(media.url ? { url: media.url, width: media.width, height: media.height } : {}),
  };
}

/** Drops keys whose value is null, so optional properties stay absent. */
function compact<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== null && v !== undefined),
  ) as T;
}

const iso = (d: Date | null | undefined): string | undefined =>
  d ? d.toISOString() : undefined;

// ---------------------------------------------------------------------------

type AttachmentRow = {
  title: string;
  fileUrl: string;
  bytes: number;
  pages: number | null;
};

export const toAttachment = (a: AttachmentRow): Attachment =>
  compact({
    title: a.title,
    href: a.fileUrl,
    bytes: a.bytes,
    pages: a.pages ?? undefined,
  });

type NoticeRow = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  category: PrismaNoticeCategory;
  isPinned: boolean;
  session: string | null;
  publishAt: Date | null;
  createdAt: Date;
  attachments?: AttachmentRow[];
};

export function toNotice(n: NoticeRow): Notice {
  return compact({
    slug: n.slug,
    title: n.title,
    summary: n.summary,
    body: n.body,
    category: toNoticeCategory(n.category),
    // A published notice always has publishAt; createdAt is a defensive floor.
    publishedAt: (n.publishAt ?? n.createdAt).toISOString(),
    isPinned: n.isPinned || undefined,
    session: n.session ?? undefined,
    attachments: n.attachments?.length
      ? n.attachments.map(toAttachment)
      : undefined,
  });
}

type EventRow = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  venue: string;
  startAt: Date;
  endAt: Date | null;
  isAllDay: boolean;
  registrationUrl: string | null;
  registrationDeadline: Date | null;
  volunteersCount: number | null;
  beneficiaries: number | null;
  wing: { slug: string } | null;
  cover: MediaRow;
  album: { slug: string } | null;
  report: {
    title: string;
    fileUrl: string;
    bytes: number;
    pages: number | null;
  } | null;
};

export function toEvent(e: EventRow): EventItem {
  return compact({
    slug: e.slug,
    title: e.title,
    summary: e.summary,
    body: e.body,
    wing: e.wing?.slug ?? "",
    startAt: e.startAt.toISOString(),
    endAt: iso(e.endAt),
    venue: e.venue,
    isAllDay: e.isAllDay || undefined,
    registrationUrl: e.registrationUrl ?? undefined,
    registrationDeadline: iso(e.registrationDeadline),
    cover: toMediaRef(e.cover, `Photograph from ${e.title}`),
    volunteersCount: e.volunteersCount ?? undefined,
    beneficiaries: e.beneficiaries ?? undefined,
    albumSlug: e.album?.slug ?? undefined,
    report: e.report ? toAttachment(e.report) : undefined,
  });
}

type WingRow = {
  slug: string;
  name: string;
  tagline: string;
  description: string[];
  objectives: string[];
  iconPath: string;
};

export const toWing = (w: WingRow): Wing => ({
  slug: w.slug,
  name: w.name,
  tagline: w.tagline,
  description: w.description,
  objectives: w.objectives,
  iconPath: w.iconPath,
});

type PersonRow = {
  id: string;
  name: string;
  role: PrismaPersonRole;
  designation: string;
  department: string | null;
  session: string | null;
  unit: string | null;
  branch: string | null;
  order: number;
  photo: MediaRow;
};

export const toPerson = (p: PersonRow): Person =>
  compact({
    id: p.id,
    name: p.name,
    role: toPersonRole(p.role),
    designation: p.designation,
    department: p.department ?? undefined,
    session: p.session ?? undefined,
    unit: p.unit ?? undefined,
    branch: p.branch ?? undefined,
    photo: toMediaRef(p.photo, `Portrait of ${p.name}`),
    order: p.order,
  });

type AlbumRow = {
  slug: string;
  title: string;
  date: Date | null;
  description: string | null;
  createdAt: Date;
  events?: { slug: string }[];
  cover?: MediaRow;
  items: { media: MediaRow }[];
};

export const toAlbum = (a: AlbumRow): Album =>
  compact({
    slug: a.slug,
    title: a.title,
    date: (a.date ?? a.createdAt).toISOString(),
    description: a.description ?? undefined,
    eventSlug: a.events?.[0]?.slug,
    // An album with no cover chosen falls back to its first photograph, so the
    // gallery index is never a grid of empty boxes next to full albums.
    cover: a.cover
      ? toMediaRef(a.cover, a.title)
      : a.items[0]
        ? toMediaRef(a.items[0].media, a.title)
        : undefined,
    items: a.items.map((i) => toMediaRef(i.media, a.title)),
  });

type DocumentRow = {
  title: string;
  category: PrismaDocCategory;
  year: number | null;
  fileUrl: string;
  bytes: number;
  pages: number | null;
};

export const toDocument = (d: DocumentRow): DocumentItem =>
  compact({
    title: d.title,
    category: toDocCategory(d.category),
    year: d.year ?? undefined,
    href: d.fileUrl,
    bytes: d.bytes,
    pages: d.pages ?? undefined,
  });

type AchievementRow = {
  title: string;
  description: string;
  date: Date | null;
  media: MediaRow;
};

export const toAchievement = (a: AchievementRow): Achievement =>
  compact({
    title: a.title,
    description: a.description,
    date: iso(a.date),
    media: toMediaRef(a.media, a.title),
  });

type StatRow = {
  label: string;
  value: number;
  suffix: string | null;
  iconPath: string;
};

export const toStat = (s: StatRow): StatCounter =>
  compact({
    label: s.label,
    value: s.value,
    suffix: s.suffix ?? undefined,
    iconPath: s.iconPath,
  });

type HeroRow = {
  headline: string;
  subhead: string;
  ctaLabel: string | null;
  ctaHref: string | null;
  media: MediaRow;
};

export const toHeroSlide = (h: HeroRow): HeroSlide =>
  compact({
    headline: h.headline,
    subhead: h.subhead,
    ctaLabel: h.ctaLabel ?? undefined,
    ctaHref: h.ctaHref ?? undefined,
    media: toMediaRef(h.media, h.headline),
  });
