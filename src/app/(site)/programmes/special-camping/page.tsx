import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { MediaSlot } from "@/components/ui/media-slot";

export const metadata: Metadata = {
  title: "Special Camping Programme",
  description:
    "The annual seven-day residential NSS camp in an adopted village near NIT Hamirpur.",
};

const days = [
  { day: "Day 1", title: "Arrival and household survey" },
  { day: "Day 2", title: "Sanitation survey and cleanliness drive" },
  { day: "Day 3", title: "Health check-up camp" },
  { day: "Day 4", title: "Adult literacy and digital literacy sessions" },
  { day: "Day 5", title: "Plantation and water conservation work" },
  { day: "Day 6", title: "Awareness sessions and cultural programme" },
  { day: "Day 7", title: "Review, handover and departure" },
];

export default function SpecialCampingPage() {
  return (
    <PageShell
      crumbs={[
        { label: "Programmes", href: "/programmes" },
        { label: "Special Camping" },
      ]}
      title="Special Camping Programme"
      lead="A seven-day residential camp in an adopted village — the part of NSS that volunteers remember."
      wide
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Prose>
            <p>
              Special Camping is a mandatory component of the National Service Scheme.
              Selected volunteers live in an adopted village for seven days and work on
              a programme agreed in advance with the village administration.
            </p>
            <p>
              Every enrolled volunteer is expected to take part in at least one special
              camp during their enrolment.
            </p>

            <h2>Selection</h2>
            <p>
              Selection is announced by notice each year. Volunteers who have kept up
              their regular activity hours are given preference. The selection list and
              reporting instructions are published under Notices.
            </p>

            <h2>A typical camp schedule</h2>
          </Prose>

          <ol className="mt-4 space-y-0">
            {days.map((d, i) => (
              <li key={d.day} className="relative flex gap-4 pb-5 last:pb-0">
                {i < days.length - 1 && (
                  <span
                    className="absolute top-9 bottom-0 left-[1.6rem] w-px bg-ink-300"
                    aria-hidden="true"
                  />
                )}
                <span
                  className="relative z-10 flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-md border border-ink-300 bg-navy-50 text-xs leading-tight font-bold text-navy-700"
                  aria-hidden="true"
                >
                  {d.day.replace("Day ", "D")}
                </span>
                <div className="pt-2.5">
                  <h3 className="text-h4">
                    <span className="sr-only">{d.day}: </span>
                    {d.title}
                  </h3>
                </div>
              </li>
            ))}
          </ol>

          <Prose>
            <p className="mt-6 text-sm text-ink-500 italic">
              The schedule above is indicative. The NSS office publishes the actual
              camp programme each year through the administration panel.
            </p>
          </Prose>
        </div>

        <aside className="space-y-4">
          <MediaSlot
            alt="Volunteers at the special camping programme in an adopted village"
            label="Camp photograph"
            ratio="4/3"
          />
          <MediaSlot
            alt="Village household survey during the special camp"
            label="Survey photograph"
            ratio="4/3"
          />
        </aside>
      </div>
    </PageShell>
  );
}
