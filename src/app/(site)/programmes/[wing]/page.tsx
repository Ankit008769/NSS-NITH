import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/content/event-card";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { MediaSlot } from "@/components/ui/media-slot";
import { getEventsByWing, getWing, getWings } from "@/server/repos";

export async function generateStaticParams() {
  return (await getWings()).map((w) => ({ wing: w.slug }));
}

export async function generateMetadata(
  props: PageProps<"/programmes/[wing]">,
): Promise<Metadata> {
  const { wing: slug } = await props.params;
  const wing = await getWing(slug);
  if (!wing) return { title: "Programme not found" };
  return { title: wing.name, description: wing.tagline };
}

export default async function WingPage(props: PageProps<"/programmes/[wing]">) {
  const { wing: slug } = await props.params;
  const wing = await getWing(slug);
  if (!wing) notFound();

  const wingEvents = await getEventsByWing(wing.slug);

  return (
    <PageShell
      crumbs={[{ label: "Programmes", href: "/programmes" }, { label: wing.name }]}
      title={wing.name}
      lead={wing.tagline}
      wide
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Prose>
            {wing.description.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            <h2>What this wing does</h2>
            <ul>
              {wing.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </Prose>
        </div>

        <aside>
          <MediaSlot
            alt={`Photograph of ${wing.name} wing activity`}
            label="Wing photograph"
            ratio="4/3"
          />
        </aside>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 border-b-2 border-navy-600 pb-2 text-h2">
          Activities under this wing
        </h2>
        {wingEvents.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* EventCard renders an <article>; a <ul> may only contain <li>. */}
            {wingEvents.map((event) => (
              <li key={event.slug}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No activities recorded yet"
            description="Events tagged to this wing will be listed here."
          />
        )}
      </section>
    </PageShell>
  );
}
