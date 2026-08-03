import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";
import type { PersonRole } from "@/generated/prisma/enums";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "People" };

const TABS: { key: PersonRole; label: string }[] = [
  { key: "COORDINATOR", label: "Coordinators" },
  { key: "PROGRAMME_OFFICER", label: "Programme Officers" },
  { key: "COUNCIL", label: "Student council" },
  { key: "VOLUNTEER", label: "Volunteers" },
  { key: "ALUMNI", label: "Alumni" },
];

export default async function AdminPeoplePage(props: {
  searchParams: Promise<{ role?: string; deleted?: string }>;
}) {
  await requireUser();
  const { role, deleted } = await props.searchParams;
  const active = TABS.find((t) => t.key === role)?.key ?? "COORDINATOR";

  const people = await requireDb().person.findMany({
    where: { role: active },
    orderBy: [{ order: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      designation: true,
      session: true,
      unit: true,
      order: true,
      isPublic: true,
      showContact: true,
    },
  });

  return (
    <>
      <AdminPageHeader
        title="People"
        crumbs={[{ label: "People" }]}
        lead="Coordinators, officers, the student council and the volunteer roster."
        action={
          <Link
            href="/nssadmin/people/new"
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            Add a person
          </Link>
        }
      />

      {deleted && (
        <p role="status" className="mb-4 rounded-md border border-ink-300 bg-paper px-4 py-3 text-sm">
          Removed from the roster.
        </p>
      )}

      <nav aria-label="Filter by role" className="mb-4 border-b border-ink-300">
        <ul className="flex flex-wrap gap-1">
          {TABS.map((t) => (
            <li key={t.key}>
              <Link
                href={`/nssadmin/people?role=${t.key}`}
                aria-current={active === t.key ? "page" : undefined}
                className={`inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-semibold ${
                  active === t.key
                    ? "border-red-500 text-navy-700"
                    : "border-transparent text-ink-700 hover:text-navy-600"
                }`}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {people.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          Nobody in this group yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-md border border-ink-300 bg-paper">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">People in the selected role, in display order</caption>
            <thead className="border-b border-ink-300 bg-ink-50">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">Order</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Name</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Designation</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Session</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Visibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-300">
              {people.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 text-ink-500" data-tabular>{p.order}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/nssadmin/people/${p.id}`}
                      className="font-medium text-navy-700 hover:underline"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-700">
                    {p.designation}
                    {p.unit && <span className="text-ink-500"> · {p.unit}</span>}
                  </td>
                  <td className="px-4 py-3 text-ink-700" data-tabular>{p.session ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-700">
                    {p.isPublic ? "Public" : "Hidden"}
                    {p.showContact && (
                      <span className="ml-1 text-xs text-warning">· contact shown</span>
                    )}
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
