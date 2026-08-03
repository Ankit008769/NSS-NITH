import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { SubmissionControls } from "@/components/admin/submission-row";
import { requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Inbox" };

const STATUS_STYLE: Record<string, string> = {
  NEW: "border-warning bg-gold-100 text-ink-900",
  REVIEWED: "border-navy-300 bg-navy-50 text-navy-800",
  ACCEPTED: "border-success bg-paper text-success",
  REJECTED: "border-ink-300 bg-ink-100 text-ink-700",
};
const STATUS_LABEL: Record<string, string> = {
  NEW: "New", REVIEWED: "Reviewed", ACCEPTED: "Accepted", REJECTED: "Not taken forward",
};

function Badge({ status }: { status: string }) {
  return (
    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status] ?? ""}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

/**
 * Volunteer applications and public feedback.
 *
 * Gated at PROGRAMME_OFFICER because both tables hold personal data — names,
 * roll numbers, phone numbers — which an Editor has no reason to read.
 */
export default async function InboxPage(props: {
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireUser("PROGRAMME_OFFICER");
  const { tab } = await props.searchParams;
  const showFeedback = tab === "feedback";

  const db = requireDb();
  const [applications, feedback] = await Promise.all([
    showFeedback
      ? Promise.resolve([])
      : db.volunteerApplication.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 200 }),
    showFeedback
      ? db.feedbackMessage.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 200 })
      : Promise.resolve([]),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Inbox"
        crumbs={[{ label: "Inbox" }]}
        lead="Submissions from the public website."
        action={
          <a
            href={`/nssadmin/api/inbox/export?kind=${showFeedback ? "feedback" : "applications"}`}
            className="inline-flex min-h-11 items-center rounded-md border border-ink-300 bg-paper px-4 font-semibold text-ink-900 hover:bg-ink-100"
          >
            Export CSV
          </a>
        }
      />

      <p className="mb-4 rounded-md border border-navy-300 bg-navy-50 px-4 py-3 text-sm text-navy-800">
        These records contain personal information. Exports are logged in the
        audit trail — download them only when you need to, and delete the file
        when you are done.
      </p>

      <nav aria-label="Inbox sections" className="mb-4 border-b border-ink-300">
        <ul className="flex gap-1">
          {[{ key: "", label: "Volunteer applications" }, { key: "feedback", label: "Feedback" }].map((t) => {
            const active = (tab ?? "") === t.key;
            return (
              <li key={t.label}>
                <Link
                  href={t.key ? `/nssadmin/inbox?tab=${t.key}` : "/nssadmin/inbox"}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-semibold ${
                    active ? "border-red-500 text-navy-700" : "border-transparent text-ink-700 hover:text-navy-600"
                  }`}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {showFeedback ? (
        feedback.length === 0 ? (
          <Empty what="feedback messages" />
        ) : (
          <ul className="space-y-3">
            {feedback.map((m) => (
              <li key={m.id} className="rounded-md border border-ink-300 bg-paper p-4">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-semibold text-ink-900">{m.name}</span>
                  <a href={`mailto:${m.email}`} className="text-sm text-navy-600 hover:underline">{m.email}</a>
                  <Badge status={m.status} />
                  <time dateTime={m.createdAt.toISOString()} className="ml-auto text-sm text-ink-500" data-tabular>
                    {m.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}
                  </time>
                </div>
                {m.subject && <p className="mt-1 font-medium text-ink-900">{m.subject}</p>}
                <p className="mt-1 whitespace-pre-wrap text-sm text-ink-700">{m.message}</p>
                <SubmissionControls id={m.id} kind="feedback" status={m.status} />
              </li>
            ))}
          </ul>
        )
      ) : applications.length === 0 ? (
        <Empty what="volunteer applications" />
      ) : (
        <ul className="space-y-3">
          {applications.map((a) => (
            <li key={a.id} className="rounded-md border border-ink-300 bg-paper p-4">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-semibold text-ink-900">{a.name}</span>
                <span className="text-sm text-ink-700" data-tabular>{a.rollNumber}</span>
                <span className="text-sm text-ink-700">{a.branch} · Year {a.year}</span>
                <Badge status={a.status} />
                <time dateTime={a.createdAt.toISOString()} className="ml-auto text-sm text-ink-500" data-tabular>
                  {a.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </time>
              </div>
              <p className="mt-1 text-sm">
                <a href={`mailto:${a.email}`} className="text-navy-600 hover:underline">{a.email}</a>
                <span className="text-ink-500"> · {a.phone}</span>
              </p>
              {a.motivation && (
                <p className="mt-2 whitespace-pre-wrap text-sm text-ink-700">{a.motivation}</p>
              )}
              <SubmissionControls id={a.id} kind="application" status={a.status} notes={a.notes ?? ""} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Empty({ what }: { what: string }) {
  return (
    <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
      No {what} yet. They will appear here once the public forms go live in Phase 6.
    </p>
  );
}
