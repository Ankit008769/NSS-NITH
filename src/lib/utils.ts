/**
 * Minimal class-name joiner. Deliberately not `clsx` + `tailwind-merge`: the public
 * components are hand-built and don't accept arbitrary overriding class soup, so the
 * merge behaviour would be dead weight. Revisit if the admin panel needs it.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Indian-English long date, e.g. "12 August 2026". */
export function formatDate(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/** Short form for dense list rows, e.g. "12 Aug 2026". */
export function formatDateShort(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/** Split a date into parts for the date-block component used on event cards. */
export function dateParts(input: Date | string): {
  day: string;
  month: string;
  year: string;
} {
  const date = typeof input === "string" ? new Date(input) : input;
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "Asia/Kolkata" }).format(
      date,
    );
  return {
    day: fmt({ day: "2-digit" }),
    month: fmt({ month: "short" }).toUpperCase(),
    year: fmt({ year: "numeric" }),
  };
}

/** Time of day, e.g. "10:30 am". Returns null for all-day items. */
export function formatTime(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(date);
}

/**
 * A notice is flagged NEW for 14 days after publication. The badge always carries
 * the word "New" as well as colour — WCAG 1.4.1, information not by colour alone.
 */
export function isNew(publishedAt: Date | string, days = 14): boolean {
  const date = typeof publishedAt === "string" ? new Date(publishedAt) : publishedAt;
  const ageMs = Date.now() - date.getTime();
  return ageMs >= 0 && ageMs < days * 24 * 60 * 60 * 1000;
}

/** Human file size for PDF chips, e.g. "240 KB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
