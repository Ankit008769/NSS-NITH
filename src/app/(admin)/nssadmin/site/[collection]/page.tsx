import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";
import { findCollection } from "@/server/admin/collections/registry";

export async function generateMetadata(
  props: PageProps<"/nssadmin/site/[collection]">,
): Promise<Metadata> {
  const { collection } = await props.params;
  return { title: findCollection(collection)?.label ?? "Site content" };
}

export default async function CollectionListPage(
  props: PageProps<"/nssadmin/site/[collection]">,
) {
  await requireUser();
  const { collection: key } = await props.params;
  const { deleted } = await props.searchParams;

  const collection = findCollection(key);
  if (!collection) notFound();

  const rows = await collection.adapter.list();

  return (
    <>
      <AdminPageHeader
        title={collection.label}
        crumbs={[
          { label: "Site content", href: "/nssadmin/site" },
          { label: collection.label },
        ]}
        lead={collection.description}
        action={
          <Link
            href={`/nssadmin/site/${collection.key}/new`}
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            Add {collection.singular}
          </Link>
        }
      />

      {deleted && (
        <p role="status" className="mb-4 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm">
          Deleted.
        </p>
      )}

      {rows.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          Nothing here yet.
        </p>
      ) : (
        <ul className="divide-y divide-ink-300 rounded-md border border-ink-300 bg-paper">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-x-3 px-4 py-3">
              <span className="w-8 shrink-0 text-sm text-ink-500" data-tabular>
                {row.order ?? "—"}
              </span>
              <span className="min-w-0 flex-1">
                <Link
                  href={`/nssadmin/site/${collection.key}/${row.id}`}
                  className="font-medium text-navy-700 hover:underline"
                >
                  {row.primary}
                </Link>
                {row.secondary && (
                  <span className="block truncate text-sm text-ink-500">
                    {row.secondary}
                  </span>
                )}
              </span>
              {/* Never colour alone — the word carries the meaning (WCAG 1.4.1). */}
              <span
                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  row.isActive
                    ? "border-success bg-paper text-success"
                    : "border-ink-300 bg-ink-100 text-ink-700"
                }`}
              >
                {row.isActive ? "Shown" : "Hidden"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
