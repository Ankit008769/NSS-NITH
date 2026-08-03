import type { Metadata } from "next";
import { PersonCard } from "@/components/content/person-card";
import { PageShell } from "@/components/layout/page-shell";
import { Callout } from "@/components/ui/card";
import { getPeopleByRole } from "@/server/repos";

export const metadata: Metadata = {
  title: "Coordinator & Programme Officers",
  description:
    "The Programme Coordinator and Programme Officers of the NSS unit at NIT Hamirpur.",
};

export default async function CoordinatorsPage() {
  const [coordinators, officers] = await Promise.all([
    getPeopleByRole("coordinator"),
    getPeopleByRole("programme-officer"),
  ]);

  return (
    <PageShell
      crumbs={[
        { label: "People", href: "/people/coordinators" },
        { label: "Coordinator & Officers" },
      ]}
      title="Coordinator & Programme Officers"
      lead="The faculty members responsible for the scheme at NIT Hamirpur."
      wide
    >
      <Callout tone="info" title="Names are not yet published">
        Office-bearer names and photographs are entered by the NSS office through the
        administration panel. Roles are shown below so the structure is visible.
      </Callout>

      <section className="mt-8">
        <h2 className="mb-4 border-b-2 border-navy-600 pb-2 text-h2">
          Programme Coordinator
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {coordinators.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 border-b-2 border-navy-600 pb-2 text-h2">
          Programme Officers
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {officers.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
