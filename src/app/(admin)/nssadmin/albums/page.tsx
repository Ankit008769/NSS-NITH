import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { requireUser } from "@/lib/auth/guard";
import { formatDate } from "@/lib/utils";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Gallery albums" };

export default async function AlbumsPage(props: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  await requireUser();
  const { deleted } = await props.searchParams;

  const albums = await requireDb().album.findMany({
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: { _count: { select: { items: true } } },
  });

  return (
    <>
      <AdminPageHeader
        title="Gallery albums"
        crumbs={[{ label: "Gallery albums" }]}
        lead="Photograph collections shown at /gallery. Every photograph needs a description before it goes up."
        action={
          <Link
            href="/nssadmin/albums/new"
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            New album
          </Link>
        }
      />

      {deleted && (
        <p role="status" className="mb-4 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm">
          Album deleted. The photographs themselves stay in the media library.
        </p>
      )}

      {albums.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          No albums yet.
        </p>
      ) : (
        <ul className="divide-y divide-ink-300 rounded-md border border-ink-300 bg-paper">
          {albums.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <Link
                  href={`/nssadmin/albums/${a.id}`}
                  className="font-medium text-navy-700 hover:underline"
                >
                  {a.title}
                </Link>
                <span className="block text-sm text-ink-500">
                  {a._count.items} {a._count.items === 1 ? "photograph" : "photographs"}
                  {a.date && ` · ${formatDate(a.date.toISOString())}`}
                </span>
              </span>
              <StatusBadge status={a.status} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
