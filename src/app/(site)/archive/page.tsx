import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { getEvents, getNotices } from "@/server/repos";
import { formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Archive",
  description: "Archived notices and events by year.",
};

type Entry = { title: string; href: string; date: string; kind: string };

/**
 * Content archival is a GIGW requirement (doc 04 §2): time-sensitive material has to
 * remain reachable after it leaves the front pages, organised so it can be found.
 */
export default async function ArchivePage(props: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year } = await props.searchParams;
  const [notices, events] = await Promise.all([getNotices(), getEvents()]);

  const entries: Entry[] = [
    ...notices.map((n) => ({
      title: n.title,
      href: `/notices/${n.slug}`,
      date: n.publishedAt,
      kind: "Notice",
    })),
    ...events.map((e) => ({
      title: e.title,
      href: `/events/${e.slug}`,
      date: e.startAt,
      kind: "Event",
    })),
  ].sort((a, b) => +new Date(b.date) - +new Date(a.date));

  const years = [...new Set(entries.map((e) => new Date(e.date).getFullYear()))].sort(
    (a, b) => b - a,
  );

  const activeYear = year && years.includes(Number(year)) ? Number(year) : null;
  const shown = activeYear
    ? entries.filter((e) => new Date(e.date).getFullYear() === activeYear)
    : entries;

  return (
    <PageShell
      crumbs={[{ label: "Archive" }]}
      title="Archive"
      lead="Notices and events from earlier sessions, by year."
      wide
    >
      <nav aria-label="Filter archive by year" className="mb-6">
        <ul className="flex flex-wrap gap-2">
          <li>
            <YearChip href="/archive" label="All years" isActive={!activeYear} />
          </li>
          {years.map((y) => (
            <li key={y}>
              <YearChip
                href={`/archive?year=${y}`}
                label={String(y)}
                isActive={activeYear === y}
              />
            </li>
          ))}
        </ul>
      </nav>

      {shown.length > 0 ? (
        <ul className="divide-y divide-ink-300 border-y border-ink-300">
          {shown.map((entry) => (
            <li key={`${entry.kind}-${entry.href}`} className="flex gap-4 py-3">
              <time
                dateTime={entry.date}
                data-tabular
                className="w-24 shrink-0 text-sm text-ink-500"
              >
                {formatDateShort(entry.date)}
              </time>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={entry.href}
                  className="font-medium text-navy-700 hover:underline"
                >
                  {entry.title}
                </Link>
                <Badge variant="category">{entry.kind}</Badge>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Nothing archived for this year" />
      )}
    </PageShell>
  );
}

function YearChip({
  href,
  label,
  isActive,
}: {
  href: string;
  label: string;
  isActive: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "true" : undefined}
      data-hc-edge={isActive ? "" : undefined}
      data-tabular
      className={
        "inline-flex min-h-9 items-center rounded-md border px-3 text-sm font-medium " +
        (isActive
          ? "border-navy-600 bg-navy-600 text-paper"
          : "border-ink-300 bg-paper text-navy-700 hover:border-navy-600 hover:bg-navy-50")
      }
    >
      {label}
    </Link>
  );
}
