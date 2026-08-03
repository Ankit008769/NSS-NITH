import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { requireUser } from "@/lib/auth/guard";
import { formatDate } from "@/lib/utils";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Events" };

export default async function AdminEventsPage(props: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  await requireUser();
  const { deleted } = await props.searchParams;

  const events = await requireDb().event.findMany({
    orderBy: { startAt: "desc" },
    include: { wing: { select: { name: true } } },
  });

  return (
    <>
      <AdminPageHeader
        title="Events"
        crumbs={[{ label: "Events" }]}
        lead="Activities organised by the unit, with reports and photographs afterwards."
        action={
          <Link
            href="/nssadmin/events/new"
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            New event
          </Link>
        }
      />

      {deleted && (
        <p role="status" className="mb-4 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm">
          Event deleted.
        </p>
      )}

      {events.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          No events yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-ink-300 bg-paper">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <caption className="sr-only">Events, most recent first</caption>
            <thead className="border-b border-ink-300 bg-ink-50">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">Title</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Wing</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Starts</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-300">
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/nssadmin/events/${e.id}`}
                      className="font-medium text-navy-700 hover:underline"
                    >
                      {e.title}
                    </Link>
                    <span className="block text-xs text-ink-500">{e.venue}</span>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{e.wing?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-700" data-tabular>
                    {formatDate(e.startAt.toISOString())}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={e.status} />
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
