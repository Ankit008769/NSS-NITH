import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { getPeopleByRole } from "@/server/repos";
import { PersonCard } from "@/components/content/person-card";

export const metadata: Metadata = {
  title: "Alumni",
  description: "Former officers and notable volunteers of the NSS unit at NIT Hamirpur.",
};

export default async function AlumniPage() {
  const alumni = await getPeopleByRole("alumni");

  return (
    <PageShell
      crumbs={[{ label: "People", href: "/people/coordinators" }, { label: "Alumni" }]}
      title="Alumni"
      lead="Former Programme Officers, council members and volunteers of the unit."
      wide
    >
      {alumni.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {alumni.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No alumni recorded yet"
          description="Past office-bearers are added session by session through the administration panel."
        />
      )}
    </PageShell>
  );
}
