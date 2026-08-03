import type { Metadata } from "next";
import { PersonCard } from "@/components/content/person-card";
import { PageShell } from "@/components/layout/page-shell";
import { Callout } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getPeopleByRole } from "@/server/repos";

export const metadata: Metadata = {
  title: "Student Council",
  description: "Office bearers of the NSS unit at NIT Hamirpur for the current session.",
};

export default async function CouncilPage() {
  const council = await getPeopleByRole("council");

  return (
    <PageShell
      crumbs={[
        { label: "People", href: "/people/coordinators" },
        { label: "Student Council" },
      ]}
      title="Student Council"
      lead="The volunteers who run the wings and organise activities each session."
      wide
    >
      <Callout tone="info" title="Names are not yet published">
        Council names and photographs are entered by the NSS office through the
        administration panel. The session switcher becomes active once past sessions
        have been recorded.
      </Callout>

      {council.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {council.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState title="No council recorded for this session" />
        </div>
      )}
    </PageShell>
  );
}
