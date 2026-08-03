import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { EventForm } from "@/components/admin/event-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { can, requireUser } from "@/lib/auth/guard";
import {
  deleteEventAction,
  transitionEventAction,
} from "@/server/admin/actions/events";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit event" };

function toLocalInput(date: Date | null): string {
  if (!date) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function EditEventPage(props: PageProps<"/nssadmin/events/[id]">) {
  const user = await requireUser();
  const { id } = await props.params;
  const { created } = await props.searchParams;

  const db = requireDb();
  const [event, wings] = await Promise.all([
    db.event.findUnique({ where: { id }, include: { cover: { select: { alt: true } } } }),
    db.wing.findMany({ where: { isActive: true }, orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!event) notFound();

  const isPublished = event.status === "PUBLISHED";

  return (
    <>
      <AdminPageHeader
        title={event.title}
        crumbs={[{ label: "Events", href: "/nssadmin/events" }, { label: "Edit" }]}
        action={<StatusBadge status={event.status} />}
      />

      {created && (
        <p role="status" className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success">
          Draft created. Publish it when you are ready.
        </p>
      )}

      {can.publish(user) && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-md border border-ink-300 bg-paper p-4">
          <p className="mr-auto text-sm text-ink-700">
            {isPublished ? "This event is on the public website." : "Not visible to the public."}
          </p>
          {!isPublished ? (
            <form action={transitionEventAction}>
              <input type="hidden" name="id" value={event.id} />
              <input type="hidden" name="transition" value="publish" />
              <button type="submit" className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700">
                Publish
              </button>
            </form>
          ) : (
            <>
              <Link href={`/events/${event.slug}`} className="inline-flex min-h-11 items-center rounded-md border border-ink-300 px-4 text-sm font-semibold text-navy-700 hover:bg-ink-100">
                View on site
              </Link>
              <form action={transitionEventAction}>
                <input type="hidden" name="id" value={event.id} />
                <input type="hidden" name="transition" value="unpublish" />
                <button type="submit" className="inline-flex min-h-11 items-center rounded-md border border-ink-300 px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100">
                  Unpublish
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <EventForm
        mode="edit"
        wings={wings}
        initial={{
          id: event.id,
          slug: event.slug,
          title: event.title,
          summary: event.summary,
          body: event.body.join("\n\n"),
          wingId: event.wingId ?? "",
          venue: event.venue,
          startAt: toLocalInput(event.startAt),
          endAt: toLocalInput(event.endAt),
          isAllDay: event.isAllDay,
          registrationUrl: event.registrationUrl ?? "",
          registrationDeadline: toLocalInput(event.registrationDeadline),
          volunteersCount: event.volunteersCount?.toString() ?? "",
          beneficiaries: event.beneficiaries?.toString() ?? "",
          coverAlt: event.cover?.alt ?? "",
          isDraft: event.status === "DRAFT",
        }}
      />

      {can.publish(user) && (
        <section className="mt-10 max-w-3xl rounded-md border border-red-600 bg-paper p-4">
          <h2 className="text-h4 text-red-800">Delete this event</h2>
          <p className="mt-1 text-sm text-ink-700">Permanent. Unpublishing is usually enough.</p>
          <form action={deleteEventAction} className="mt-3">
            <input type="hidden" name="id" value={event.id} />
            <button type="submit" className="inline-flex min-h-11 items-center rounded-md bg-red-600 px-5 font-semibold text-paper hover:bg-red-700">
              Delete permanently
            </button>
          </form>
        </section>
      )}
    </>
  );
}
