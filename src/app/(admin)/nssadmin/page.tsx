import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { can, requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

/**
 * Dashboard — what needs attention, not vanity numbers.
 *
 * The counts are chosen to answer "is anything waiting on me?": unpublished
 * drafts, items scheduled to appear, and unread submissions from the public.
 */
export default async function AdminDashboard(props: {
  searchParams: Promise<{ denied?: string; recovery?: string }>;
}) {
  const user = await requireUser();
  const { denied, recovery } = await props.searchParams;
  const db = requireDb();
  const now = new Date();

  const [drafts, scheduled, applications, feedback, recentAudit] = await Promise.all([
    db.notice.count({ where: { status: "DRAFT" } }),
    db.notice.count({ where: { status: "PUBLISHED", publishAt: { gt: now } } }),
    can.viewInbox(user)
      ? db.volunteerApplication.count({ where: { status: "NEW" } })
      : Promise.resolve(0),
    can.viewInbox(user)
      ? db.feedbackMessage.count({ where: { status: "NEW" } })
      : Promise.resolve(0),
    can.viewAudit(user)
      ? db.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 8,
          include: { user: { select: { name: true } } },
        })
      : Promise.resolve([]),
  ]);

  const [noticeCount, eventCount, peopleCount, mediaCount] = await Promise.all([
    db.notice.count(),
    db.event.count(),
    db.person.count(),
    db.media.count(),
  ]);

  return (
    <>
      <AdminPageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        lead="Everything published here appears on the public NSS website."
      />

      {denied && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-red-600 bg-red-100 px-4 py-3 text-sm font-medium text-red-800"
        >
          You do not have permission to open that section.
        </div>
      )}
      {recovery && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-warning bg-gold-100 px-4 py-3 text-sm font-medium text-ink-900"
        >
          You signed in with a recovery code, so you now have one fewer. Set up your
          authenticator app again if you have lost access to it.
        </div>
      )}

      <section aria-labelledby="attention" className="mb-8">
        <h2 id="attention" className="text-h4">
          Needs attention
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AttentionCard label="Draft notices" value={drafts} href="/nssadmin/notices?status=DRAFT" />
          <AttentionCard label="Scheduled to publish" value={scheduled} href="/nssadmin/notices?status=SCHEDULED" />
          {can.viewInbox(user) && (
            <>
              <AttentionCard label="New volunteer applications" value={applications} href="/nssadmin/inbox" />
              <AttentionCard label="Unread feedback" value={feedback} href="/nssadmin/inbox?tab=feedback" />
            </>
          )}
        </ul>
      </section>

      <section aria-labelledby="library" className="mb-8">
        <h2 id="library" className="text-h4">
          Content library
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <CountCard label="Notices" value={noticeCount} href="/nssadmin/notices" />
          <CountCard label="Events" value={eventCount} href="/nssadmin/events" />
          <CountCard label="People" value={peopleCount} href="/nssadmin/people" />
          <CountCard label="Media items" value={mediaCount} href="/nssadmin/media" />
        </ul>
      </section>

      {can.viewAudit(user) && recentAudit.length > 0 && (
        <section aria-labelledby="recent">
          <div className="flex items-baseline justify-between">
            <h2 id="recent" className="text-h4">
              Recent activity
            </h2>
            <Link
              href="/nssadmin/audit"
              className="text-sm font-semibold text-navy-600 hover:underline"
            >
              Full audit log
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-ink-300 rounded-md border border-ink-300 bg-paper">
            {recentAudit.map((entry) => (
              <li key={entry.id} className="flex flex-wrap gap-x-2 px-4 py-2.5 text-sm">
                <span className="font-medium text-ink-900">
                  {entry.user?.name ?? "System"}
                </span>
                <span className="text-ink-700">
                  {entry.action} · {entry.entity}
                </span>
                <time
                  dateTime={entry.createdAt.toISOString()}
                  className="ml-auto text-ink-500"
                  data-tabular
                >
                  {formatDate(entry.createdAt.toISOString())}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function AttentionCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="hover-lift block rounded-md border border-ink-300 bg-paper p-4 hover:border-navy-600"
      >
        <span
          className={`font-serif text-h1 font-bold ${value > 0 ? "text-red-600" : "text-ink-500"}`}
          data-tabular
        >
          {value}
        </span>
        <span className="mt-0.5 block text-sm text-ink-700">{label}</span>
      </Link>
    </li>
  );
}

function CountCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="hover-lift block rounded-md border border-ink-300 bg-paper p-4 hover:border-navy-600"
      >
        <span className="font-serif text-h2 font-bold text-navy-700" data-tabular>
          {value}
        </span>
        <span className="mt-0.5 block text-sm text-ink-700">{label}</span>
      </Link>
    </li>
  );
}
