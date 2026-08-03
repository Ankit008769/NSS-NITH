import type { Status } from "@/generated/prisma/enums";

const STYLES: Record<Status, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "border-ink-300 bg-ink-100 text-ink-700" },
  SCHEDULED: {
    label: "Scheduled",
    className: "border-warning bg-gold-100 text-ink-900",
  },
  PUBLISHED: {
    label: "Published",
    className: "border-success bg-paper text-success",
  },
  ARCHIVED: { label: "Archived", className: "border-ink-300 bg-paper text-ink-500" },
};

/**
 * A PUBLISHED row whose publish date is still in the future is really
 * "scheduled" — showing it as live would tell an editor their notice is on the
 * site when it is not.
 *
 * Kept out of the component because it reads the clock: `Date.now()` during
 * render is impure, and the React Compiler rejects it. The caller is a Server
 * Component that renders once per request, which is where reading the time is
 * actually well-defined.
 */
export function effectiveStatus(
  status: Status,
  publishAt: Date | null | undefined,
  now: number,
): Status {
  if (status === "PUBLISHED" && publishAt && publishAt.getTime() > now) {
    return "SCHEDULED";
  }
  return status;
}

/**
 * Status is never signalled by colour alone — the word is always present
 * (WCAG 1.4.1, doc 04 §1).
 */
export function StatusBadge({ status }: { status: Status }) {
  const { label, className } = STYLES[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}
