import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Reports & documents" };

const LABELS: Record<string, string> = {
  ANNUAL_REPORT: "Annual report", CAMP_REPORT: "Camp report", CIRCULAR: "Circular",
  FORM: "Form", CONSTITUTION: "Constitution", MAGAZINE: "Magazine", OTHER: "Other",
};

export default async function AdminDocumentsPage(props: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  await requireUser();
  const { deleted } = await props.searchParams;

  const documents = await requireDb().document.findMany({
    orderBy: [{ year: "desc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <AdminPageHeader
        title="Reports & documents"
        crumbs={[{ label: "Reports & documents" }]}
        lead="Annual reports, camp reports, circulars and forms, published at /reports."
        action={
          <Link
            href="/nssadmin/documents/new"
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            Add document
          </Link>
        }
      />

      {deleted && (
        <p role="status" className="mb-4 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm">
          Document deleted, and its PDF removed from storage.
        </p>
      )}

      {documents.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          No documents yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-ink-300 bg-paper">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <caption className="sr-only">Documents, newest year first</caption>
            <thead className="border-b border-ink-300 bg-ink-50">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">Title</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Category</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Year</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Size</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-300">
              {documents.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/nssadmin/documents/${d.id}`}
                      className="font-medium text-navy-700 hover:underline"
                    >
                      {d.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{LABELS[d.category] ?? d.category}</td>
                  <td className="px-4 py-3 text-ink-700" data-tabular>{d.year ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-700" data-tabular>
                    {d.bytes > 0 ? `${(d.bytes / 1024 / 1024).toFixed(1)} MB` : "—"}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
