import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NoticeForm } from "@/components/admin/notice-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { effectiveStatus, StatusBadge } from "@/components/admin/status-badge";
import { can, requireUser } from "@/lib/auth/guard";
import {
  deleteNoticeAction,
  transitionNoticeAction,
} from "@/server/admin/actions/notices";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit notice" };

/** `datetime-local` wants `YYYY-MM-DDTHH:mm` in local time, not an ISO string. */
function toLocalInput(date: Date | null): string {
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export default async function EditNoticePage(
  props: PageProps<"/nssadmin/notices/[id]">,
) {
  const user = await requireUser();
  const { id } = await props.params;
  const { created } = await props.searchParams;

  const notice = await requireDb().notice.findUnique({ where: { id } });
  if (!notice) notFound();

  const now = new Date();
  const isPublished = notice.status === "PUBLISHED";

  return (
    <>
      <AdminPageHeader
        title={notice.title}
        crumbs={[{ label: "Notices", href: "/nssadmin/notices" }, { label: "Edit" }]}
        action={
          <StatusBadge
            status={effectiveStatus(notice.status, notice.publishAt, now.getTime())}
          />
        }
      />

      {created && (
        <p
          role="status"
          className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success"
        >
          Draft created. It is not on the public website yet — publish it when it is ready.
        </p>
      )}

      {can.publish(user) && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-md border border-ink-300 bg-paper p-4">
          <p className="mr-auto text-sm text-ink-700">
            {isPublished
              ? "This notice is on the public website."
              : notice.status === "ARCHIVED"
                ? "Archived — reachable from /archive but not listed."
                : "Draft — not visible to the public."}
          </p>

          {!isPublished && (
            <form action={transitionNoticeAction}>
              <input type="hidden" name="id" value={notice.id} />
              <input type="hidden" name="transition" value="publish" />
              <button
                type="submit"
                className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
              >
                Publish
              </button>
            </form>
          )}

          {isPublished && (
            <>
              <Link
                href={`/notices/${notice.slug}`}
                className="inline-flex min-h-11 items-center rounded-md border border-ink-300 px-4 text-sm font-semibold text-navy-700 hover:bg-ink-100"
              >
                View on site
              </Link>
              <form action={transitionNoticeAction}>
                <input type="hidden" name="id" value={notice.id} />
                <input type="hidden" name="transition" value="unpublish" />
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-md border border-ink-300 px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100"
                >
                  Unpublish
                </button>
              </form>
              <form action={transitionNoticeAction}>
                <input type="hidden" name="id" value={notice.id} />
                <input type="hidden" name="transition" value="archive" />
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-md border border-ink-300 px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100"
                >
                  Archive
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <NoticeForm
        mode="edit"
        initial={{
          id: notice.id,
          slug: notice.slug,
          title: notice.title,
          summary: notice.summary,
          body: notice.body.join("\n\n"),
          category: notice.category,
          session: notice.session ?? "",
          isPinned: notice.isPinned,
          publishAt: toLocalInput(notice.publishAt),
          expireAt: toLocalInput(notice.expireAt),
          isDraft: notice.status === "DRAFT",
        }}
      />

      {can.publish(user) && (
        <section className="mt-10 max-w-3xl rounded-md border border-red-600 bg-paper p-4">
          <h2 className="text-h4 text-red-800">Delete this notice</h2>
          <p className="mt-1 text-sm text-ink-700">
            Permanent, and it takes the notice off the public site immediately.
            Archiving is usually the better choice — it keeps the record.
          </p>
          <form action={deleteNoticeAction} className="mt-3">
            <input type="hidden" name="id" value={notice.id} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-md bg-red-600 px-5 font-semibold text-paper hover:bg-red-700"
            >
              Delete permanently
            </button>
          </form>
        </section>
      )}
    </>
  );
}
