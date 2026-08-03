import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { Callout } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getPeopleByRole } from "@/server/repos";

export const metadata: Metadata = {
  title: "Volunteer Directory",
  description: "Enrolled NSS volunteers at NIT Hamirpur, by session and unit.",
};

export default async function VolunteersPage() {
  const volunteers = await getPeopleByRole("volunteer");

  return (
    <PageShell
      crumbs={[
        { label: "People", href: "/people/coordinators" },
        { label: "Volunteer Directory" },
      ]}
      title="Volunteer Directory"
      lead="Volunteers enrolled with the NSS unit, listed by session and unit."
      wide
    >
      <Callout tone="info" title="Contact details are not published">
        The directory lists enrolled volunteers by name, session and unit only. Phone
        numbers and email addresses are held in the administration panel and are not
        published, because an indexable page of student contact details is a privacy
        risk. Individuals can be opted in by the NSS office where there is a reason to.
      </Callout>

      {volunteers.length > 0 ? (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <caption className="sr-only">
              Enrolled NSS volunteers by session, unit and branch
            </caption>
            <thead>
              <tr className="border-b-2 border-navy-600 text-left">
                <th scope="col" className="py-2 pr-4 font-semibold text-ink-900">
                  Name
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold text-ink-900">
                  Session
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold text-ink-900">
                  Unit
                </th>
                <th scope="col" className="py-2 font-semibold text-ink-900">
                  Branch
                </th>
              </tr>
            </thead>
            <tbody>
              {volunteers.map((person) => (
                <tr key={person.id} className="border-b border-ink-300">
                  <td className="py-2 pr-4">{person.name}</td>
                  <td className="py-2 pr-4">{person.session ?? "—"}</td>
                  <td className="py-2 pr-4">{person.unit ?? "—"}</td>
                  <td className="py-2">{person.branch ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="No volunteers recorded yet"
            description="The NSS office imports the enrolled volunteer roster through the administration panel, including a CSV import for bulk enrolment."
          />
        </div>
      )}
    </PageShell>
  );
}
