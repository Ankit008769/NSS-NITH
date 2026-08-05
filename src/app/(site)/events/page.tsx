import type { Metadata } from "next";
import Link from "next/link";
import { EventCard } from "@/components/content/event-card";
import { Breadcrumb, PageHeader } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, readPage } from "@/components/ui/pagination";
import { getPastEvents, getUpcomingEvents, getWingMap } from "@/server/repos";
import { siteMeta } from "@/lib/site-meta";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming and past activities of the NSS unit at NIT Hamirpur.",
};

/**
 * The upcoming/past split depends on the current time, so a purely static build would
 * freeze it. Hourly regeneration bounds how stale the split can get; from Phase 6 a
 * publish action also revalidates this path immediately.
 */
export const revalidate = 3600;

const PER_PAGE = 12;

export default async function EventsPage(props: {
  searchParams: Promise<{ filter?: string; wing?: string; page?: string }>;
}) {
  const { filter, wing, page: pageParam } = await props.searchParams;
  const showPast = filter === "past";
  const all = showPast ? await getPastEvents() : await getUpcomingEvents();

  // `event.wing` holds the slug. The chips are labelled with the wing's real
  // name — "Swachhta", not "swachhta" — while the URL keeps the slug.
  const wingMap = await getWingMap();
  const wings = [...new Set(all.map((e) => e.wing).filter(Boolean))]
    .map((slug) => ({ slug, name: wingMap.get(slug)?.name ?? slug }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const activeWing = wings.find((w) => w.slug === wing)?.slug;
  const activeWingName = wings.find((w) => w.slug === activeWing)?.name;

  const filtered = activeWing ? all.filter((e) => e.wing === activeWing) : all;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = readPage(pageParam, totalPages);
  const events = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <Breadcrumb items={[{ label: "Events" }]} />
      <PageHeader
        title="Events"
        lead="Activities organised by the NSS unit, with reports and photographs after each one."
      />

      <div className="container-content py-8">
        {/* Tabs are links, not JS state — each view is linkable and crawlable. */}
        <nav aria-label="Filter events" className="mb-6 border-b border-ink-300">
          <ul className="flex gap-1">
            <li>
              <TabLink href="/events" label="Upcoming" isActive={!showPast} />
            </li>
            <li>
              <TabLink
                href="/events?filter=past"
                label="Past events"
                isActive={showPast}
              />
            </li>
          </ul>
        </nav>

        {/* Wing filter — only shown when the current view actually has wings. */}
        {wings.length > 1 && (
          <nav aria-label="Filter events by wing" className="mb-6">
            <ul className="flex flex-wrap gap-2">
              <li>
                <TabLink
                  href={showPast ? "/events?filter=past" : "/events"}
                  label="All wings"
                  isActive={!activeWing}
                />
              </li>
              {wings.map((w) => (
                <li key={w.slug}>
                  <TabLink
                    href={
                      showPast
                        ? `/events?filter=past&wing=${encodeURIComponent(w.slug)}`
                        : `/events?wing=${encodeURIComponent(w.slug)}`
                    }
                    label={w.name}
                    isActive={activeWing === w.slug}
                  />
                </li>
              ))}
            </ul>
          </nav>
        )}

        <p className="mb-4 text-sm text-ink-500" role="status">
          {filtered.length} {filtered.length === 1 ? "event" : "events"}
          {activeWingName ? ` in ${activeWingName}` : ""}
          {totalPages > 1 ? ` — page ${page} of ${totalPages}` : ""}
        </p>

        {events.length > 0 ? (
          <>
            {/*
              EventCard titles are <h3> — correct on wing pages where they sit
              under a section <h2>, but this index had none, so the document
              went h1 → h3 and skipped a level (WCAG 1.3.1; caught by
              Lighthouse). Visually hidden because the tabs above already say
              which list this is, but a screen reader still gets the structure.
            */}
            <h2 className="sr-only">
              {showPast ? "Past events" : "Upcoming events"}
              {activeWingName ? ` in ${activeWingName}` : ""}
            </h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {/* EventCard renders an <article>; a <ul> may only contain <li>. */}
              {events.map((event) => (
                <li key={event.slug}>
                  <EventCard event={event} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <EmptyState
            title={showPast ? "No past events recorded" : "No upcoming events"}
            description={
              showPast
                ? "Completed activities and their reports will be listed here."
                : "Scheduled activities will appear here once the NSS office publishes them."
            }
          />
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          basePath="/events"
          params={{
            ...(showPast ? { filter: "past" } : {}),
            ...(activeWing ? { wing: activeWing } : {}),
          }}
          label="Event pages"
        />

        <p className="mt-10 text-sm text-ink-500">
          Looking for something older? Try the{" "}
          <Link href="/archive" className="text-navy-600 hover:underline">
            archive
          </Link>
          .
        </p>

        <p className="mt-10 border-t border-ink-300 pt-4 text-xs text-ink-500">
          Last updated:{" "}
          <time dateTime={siteMeta.lastUpdated}>
            {formatDate(siteMeta.lastUpdated)}
          </time>
        </p>
      </div>
    </>
  );
}

function TabLink({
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
      aria-current={isActive ? "page" : undefined}
      className={
        "-mb-px inline-flex min-h-11 items-center border-b-4 px-4 font-semibold " +
        (isActive
          ? "border-red-500 text-navy-700"
          : "border-transparent text-ink-500 hover:border-ink-300 hover:text-navy-700")
      }
    >
      {label}
    </Link>
  );
}
