import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";
import { COLLECTIONS } from "@/server/admin/collections/registry";

export const metadata: Metadata = { title: "Site content" };

/** Index of the declarative collections — see server/admin/collections/types.ts. */
export default async function SiteIndexPage() {
  await requireUser();

  return (
    <>
      <AdminPageHeader
        title="Site content"
        crumbs={[{ label: "Site content" }]}
        lead="The smaller pieces of the public site: the home page banner and counters, programme wings, questions and links."
      />

      <ul className="grid gap-3 sm:grid-cols-2">
        {COLLECTIONS.map((c) => (
          <li key={c.key}>
            <Link
              href={`/nssadmin/site/${c.key}`}
              className="block h-full rounded-md border border-ink-300 bg-paper p-4 hover:border-navy-600"
            >
              <span className="font-serif text-h4 text-navy-700">{c.label}</span>
              <span className="mt-1 block text-sm text-ink-700">{c.description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
