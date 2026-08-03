import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { effectiveStatus, StatusBadge } from "@/components/admin/status-badge";
import { requireUser } from "@/lib/auth/guard";
import { formatDate } from "@/lib/utils";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Notices" };

const FILTERS = [
  { key: "", label: "All" },
  { key: "DRAFT", label: "Drafts" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "PUBLISHED", label: "Published" },
  { key: "ARCHIVED", label: "Archived" },
] as const;

export default async function AdminNoticesPage(props: {
  searchParams: Promise<{ status?: string; deleted?: string }>;
}) {
  await requireUser();
  const { status, deleted } = await props.searchParams;
  const db = requireDb();
  const now = new Date();

  // "Scheduled" is a view over PUBLISHED rows with a future date rather than a
  // stored state, so the public query needs no separate cron to reveal them.
  const where =
    status === "SCHEDULED"
      ? { status: "PUBLISHED" as const, publishAt: { gt: now } }
      : status === "PUBLISHED"
        ? {
            status: "PUBLISHED" as const,
            OR: [{ publishAt: null }, { publishAt: { lte: now } }],
          }
        : status === "DRAFT"
          ? { status: "DRAFT" as const }
          : status === "ARCHIVED"
            ? { status: "ARCHIVED" as const }
            : {};

  const notices = await db.notice.findMany({
    where,
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      status: true,
      isPinned: true,
      publishAt: true,
      updatedAt: true,
    },
  });

  return (
    <>
      <AdminPageHeader
        title="Notices"
        crumbs={[{ label: "Notices" }]}
        lead="Announcements and circulars shown on the public website."
        action={
          <Link
            href="/nssadmin/notices/new"
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            New notice
          </Link>
        }
      />

      {deleted && (
        <p role="status" className="mb-4 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm">
          Notice deleted.
        </p>
      )}

      <nav aria-label="Filter by status" className="mb-4 border-b border-ink-300">
        <ul className="flex flex-wrap gap-1">
          {FILTERS.map((f) => {
            const active = (status ?? "") === f.key;
            return (
              <li key={f.label}>
                <Link
                  href={f.key ? `/nssadmin/notices?status=${f.key}` : "/nssadmin/notices"}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-semibold ${
                    active
                      ? "border-red-500 text-navy-700"
                      : "border-transparent text-ink-700 hover:text-navy-600"
                  }`}
                >
                  {f.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {notices.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          No notices here yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-ink-300 bg-paper">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">
              Notices, newest first. Pinned notices appear at the top.
            </caption>
            <thead className="border-b border-ink-300 bg-ink-50">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">Title</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Category</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Publish date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-300">
              {notices.map((n) => (
                <tr key={n.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/nssadmin/notices/${n.id}`}
                      className="font-medium text-navy-700 hover:underline"
                    >
                      {n.title}
                    </Link>
                    {n.isPinned && (
                      <span className="ml-2 text-xs font-semibold text-red-600">
                        Pinned
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-700">{n.category}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={effectiveStatus(n.status, n.publishAt, now.getTime())} />
                  </td>
                  <td className="px-4 py-3 text-ink-700" data-tabular>
                    {n.publishAt ? formatDate(n.publishAt.toISOString()) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
