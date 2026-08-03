import type { Metadata } from "next";
import Link from "next/link";
import { NoticeRow } from "@/components/content/notice-row";
import { Breadcrumb, PageHeader } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination, readPage } from "@/components/ui/pagination";
import { getNotices } from "@/server/repos";
import type { NoticeCategory } from "@/content/types";
import { siteMeta } from "@/lib/site-meta";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Announcements & Notices",
  description: "Notices, circulars and announcements from the NSS office.",
};

/** The "New" badge is a 14-day window from publication — see revalidate note on /. */
export const revalidate = 3600;

const CATEGORIES: NoticeCategory[] = [
  "General",
  "Recruitment",
  "Camp",
  "Event",
  "Result",
  "Circular",
  "Urgent",
];

/**
 * Filters are URL state, server-rendered — a filtered view is linkable, crawlable and
 * works without JavaScript. `searchParams` is a Promise in Next 16.
 */
const PER_PAGE = 20;

export default async function NoticesPage(props: {
  searchParams: Promise<{ category?: string; session?: string; page?: string }>;
}) {
  const { category, session, page: pageParam } = await props.searchParams;
  const active = CATEGORIES.find((c) => c.toLowerCase() === category?.toLowerCase());

  const all = await getNotices();
  const sessions = [...new Set(all.map((n) => n.session).filter(Boolean))].sort().reverse();
  const activeSession = sessions.find((s) => s === session);

  const filtered = all.filter(
    (n) =>
      (!active || n.category === active) &&
      (!activeSession || n.session === activeSession),
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = readPage(pageParam, totalPages);
  const notices = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <Breadcrumb items={[{ label: "Announcements & Notices" }]} />
      <PageHeader
        title="Announcements & Notices"
        lead="Notices, circulars and announcements issued by the NSS office."
      />

      <div className="container-content py-8">
        {/* Category filter */}
        <nav aria-label="Filter notices by category" className="mb-6">
          <ul className="flex flex-wrap gap-2">
            <li>
              <FilterChip href="/notices" label="All" isActive={!active} />
            </li>
            {CATEGORIES.map((c) => (
              <li key={c}>
                <FilterChip
                  href={`/notices?category=${c.toLowerCase()}`}
                  label={c}
                  isActive={active === c}
                />
              </li>
            ))}
          </ul>
        </nav>

        {/* Session filter — only rendered when notices actually carry sessions. */}
        {sessions.length > 0 && (
          <nav aria-label="Filter notices by session" className="mb-6">
            <ul className="flex flex-wrap gap-2">
              <li>
                <FilterChip
                  href={active ? `/notices?category=${active.toLowerCase()}` : "/notices"}
                  label="All sessions"
                  isActive={!activeSession}
                />
              </li>
              {sessions.map((s) => (
                <li key={s}>
                  <FilterChip
                    href={
                      active
                        ? `/notices?category=${active.toLowerCase()}&session=${s}`
                        : `/notices?session=${s}`
                    }
                    label={s as string}
                    isActive={activeSession === s}
                  />
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Announced, so a filter change is not silent for a screen-reader user. */}
        <p className="mb-2 text-sm text-ink-500" role="status">
          {filtered.length} {filtered.length === 1 ? "notice" : "notices"}
          {active ? ` in ${active}` : ""}
          {activeSession ? ` for ${activeSession}` : ""}
          {totalPages > 1 ? ` — page ${page} of ${totalPages}` : ""}
        </p>

        {notices.length > 0 ? (
          <ul className="border-t border-ink-300">
            {notices.map((notice) => (
              <NoticeRow key={notice.slug} notice={notice} />
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No notices match these filters"
            description="Try another category or session, or view all notices."
          />
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          basePath="/notices"
          params={{
            ...(active ? { category: active.toLowerCase() } : {}),
            ...(activeSession ? { session: activeSession } : {}),
          }}
          label="Notice pages"
        />

        <p className="mt-10 text-sm text-ink-500">
          Older notices are kept in the{" "}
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

function FilterChip({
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
