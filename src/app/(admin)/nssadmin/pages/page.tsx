import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Pages" };

export default async function PagesListPage(props: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  await requireUser();
  const { deleted } = await props.searchParams;

  const pages = await requireDb().page.findMany({
    orderBy: [{ isSystem: "desc" }, { title: "asc" }],
  });

  return (
    <>
      <AdminPageHeader
        title="Pages"
        crumbs={[{ label: "Pages" }]}
        lead="Standing pages — About, Vision and Mission, and the statutory pages every government site must carry."
        action={
          <Link
            href="/nssadmin/pages/new"
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            New page
          </Link>
        }
      />

      {deleted && (
        <p role="status" className="mb-4 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm">
          Page deleted.
        </p>
      )}

      {pages.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          No editable pages yet.
        </p>
      ) : (
        <ul className="divide-y divide-ink-300 rounded-md border border-ink-300 bg-paper">
          {pages.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <Link
                  href={`/nssadmin/pages/${p.id}`}
                  className="font-medium text-navy-700 hover:underline"
                >
                  {p.title}
                </Link>
                <span className="block text-sm text-ink-500">/{p.slug}</span>
              </span>
              {p.isSystem && (
                <span className="shrink-0 rounded-full border border-navy-300 bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                  Required
                </span>
              )}
              <StatusBadge status={p.status} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
