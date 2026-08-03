import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Audit log" };

const PAGE_SIZE = 50;

/**
 * The audit trail (doc 04 §3).
 *
 * GIGW assigns accountability to a named Web Information Manager, which only
 * means anything if there is a record of who changed what and when. This page is
 * read-only by design — an audit log an administrator can edit is not an audit
 * log.
 */
export default async function AuditPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireUser("PROGRAMME_OFFICER");
  const { page } = await props.searchParams;
  const current = Math.max(1, Number(page) || 1);

  const db = requireDb();
  const [entries, total] = await Promise.all([
    db.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { user: { select: { name: true, email: true } } },
    }),
    db.auditLog.count(),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageHeader
        title="Audit log"
        crumbs={[{ label: "Audit log" }]}
        lead={`Every content change and sign-in attempt, newest first. ${total.toLocaleString("en-IN")} entries.`}
      />

      <div className="overflow-x-auto rounded-md border border-ink-300 bg-paper">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <caption className="sr-only">Audit log entries, newest first</caption>
          <thead className="border-b border-ink-300 bg-ink-50">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-semibold">When</th>
              <th scope="col" className="px-4 py-2.5 font-semibold">Who</th>
              <th scope="col" className="px-4 py-2.5 font-semibold">Action</th>
              <th scope="col" className="px-4 py-2.5 font-semibold">Item</th>
              <th scope="col" className="px-4 py-2.5 font-semibold">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-300">
            {entries.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-2.5 whitespace-nowrap text-ink-700" data-tabular>
                  <time dateTime={e.createdAt.toISOString()}>
                    {e.createdAt.toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </td>
                <td className="px-4 py-2.5">
                  {e.user ? (
                    <span className="font-medium text-ink-900">{e.user.name}</span>
                  ) : (
                    <span className="text-ink-500">—</span>
                  )}
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-700">
                  {e.action}
                </td>
                <td className="px-4 py-2.5 text-ink-700">
                  {e.entity}
                  {e.entityId && (
                    <span className="ml-1 font-mono text-xs text-ink-500">
                      {e.entityId.slice(-6)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-ink-500">
                  {e.ip ?? "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav aria-label="Audit log pages" className="mt-4 flex items-center gap-3">
          {current > 1 && (
            <a
              href={`/nssadmin/audit?page=${current - 1}`}
              className="inline-flex min-h-11 items-center rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold"
            >
              Previous
            </a>
          )}
          <span className="text-sm text-ink-700" data-tabular>
            Page {current} of {pages}
          </span>
          {current < pages && (
            <a
              href={`/nssadmin/audit?page=${current + 1}`}
              className="inline-flex min-h-11 items-center rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold"
            >
              Next
            </a>
          )}
        </nav>
      )}
    </>
  );
}
