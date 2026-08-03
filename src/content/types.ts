/**
 * Content types for the public site.
 *
 * These mirror the Prisma models in docs/03-CONTENT-MODEL-AND-ADMIN.md §1 but stay
 * framework-free so Phase 2 pages can be built and reviewed before the database
 * exists. In Phase 3 the repository layer returns these same shapes, so no page
 * component changes when the data starts coming from Postgres.
 *
 * Every media reference is a `MediaRef` — an intent to show a photograph, not a
 * photograph. See components/ui/media-slot.tsx.
 */

export type MediaRef = {
  /** Required. Describes the photograph that belongs here. */
  alt: string;
  /** Short caption drawn inside the placeholder during review. */
  label?: string;
  /**
   * Set once a file has actually been uploaded for this slot. While it is null
   * the slot still renders — as a labelled placeholder — which is what lets the
   * site ship before it has any photographs.
   */
  url?: string | null;
  width?: number | null;
  height?: number | null;
};

export type NoticeCategory =
  | "General"
  | "Recruitment"
  | "Camp"
  | "Event"
  | "Result"
  | "Circular"
  | "Urgent";

export type Attachment = {
  title: string;
  href: string;
  bytes: number;
  pages?: number;
};

export type Notice = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  category: NoticeCategory;
  publishedAt: string;
  isPinned?: boolean;
  session?: string;
  attachments?: Attachment[];
};

export type EventItem = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  wing: string;
  startAt: string;
  endAt?: string;
  venue: string;
  isAllDay?: boolean;
  registrationUrl?: string;
  registrationDeadline?: string;
  cover: MediaRef;
  volunteersCount?: number;
  beneficiaries?: number;
  albumSlug?: string;
  report?: Attachment;
};

export type Wing = {
  slug: string;
  name: string;
  tagline: string;
  description: string[];
  objectives: string[];
  /** Inline SVG path data, drawn at 24×24. Keeps the bundle free of an icon library. */
  iconPath: string;
};

export type PersonRole =
  | "coordinator"
  | "programme-officer"
  | "council"
  | "volunteer"
  | "alumni";

export type Person = {
  id: string;
  /**
   * Placeholder until the NSS office enters the real roster through the admin panel.
   * Deliberately NOT a plausible invented name — this site represents a real body and
   * fabricated office-bearers must never be able to reach production.
   */
  name: string;
  role: PersonRole;
  designation: string;
  department?: string;
  session?: string;
  unit?: string;
  branch?: string;
  photo: MediaRef;
  order: number;
};

export type Album = {
  slug: string;
  title: string;
  date: string;
  description?: string;
  eventSlug?: string;
  /** The photograph shown on the gallery index. Falls back to the first item. */
  cover?: MediaRef;
  /** Photograph slots. Count is real; the images arrive via the admin panel. */
  items: MediaRef[];
};

/**
 * An editable standing page. `blocks` is intentionally `unknown[]` here: the
 * block union is validated by server/admin/page-blocks.ts, and duplicating that
 * discriminated union in the public content types would mean two definitions to
 * keep in step.
 */
export type SitePage = {
  slug: string;
  title: string;
  blocks: unknown[];
  seoTitle?: string;
  seoDescription?: string;
};

export type DocumentCategory =
  | "Annual Report"
  | "Camp Report"
  | "Circular"
  | "Form"
  | "Constitution"
  | "Magazine";

export type DocumentItem = {
  title: string;
  category: DocumentCategory;
  year?: number;
  href: string;
  bytes: number;
  pages?: number;
};

export type Achievement = {
  title: string;
  description: string;
  date?: string;
  media: MediaRef;
};

export type StatCounter = {
  label: string;
  value: number;
  suffix?: string;
  iconPath: string;
};

export type HeroSlide = {
  headline: string;
  subhead: string;
  ctaLabel?: string;
  ctaHref?: string;
  media: MediaRef;
};

export type Faq = {
  question: string;
  answer: string;
};
