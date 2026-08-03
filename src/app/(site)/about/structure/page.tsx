import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Organisational Structure",
  description:
    "How the National Service Scheme is organised, from the Ministry down to the volunteer unit.",
};

const levels = [
  {
    title: "Ministry of Youth Affairs & Sports",
    body: "Administers the scheme nationally and issues policy, funding and guidelines.",
  },
  {
    title: "NSS Regional Directorate",
    body: "Coordinates the scheme across the states in its region.",
  },
  {
    title: "State NSS Cell / University",
    body: "Allocates volunteer units to institutions and monitors their programmes.",
  },
  {
    title: "Programme Coordinator, NIT Hamirpur",
    body: "Heads the scheme at the institute and reports to the university-level cell.",
  },
  {
    title: "Programme Officers",
    body: "Each takes charge of a volunteer unit, its activities and its records.",
  },
  {
    title: "Student Council",
    body: "Elected or nominated volunteers who run the wings and organise activities.",
  },
  {
    title: "Volunteers",
    body: "Enrolled students completing 120 hours of service a year across the wings.",
  },
];

export default function StructurePage() {
  return (
    <PageShell
      crumbs={[
        { label: "About", href: "/about/nss" },
        { label: "Organisational Structure" },
      ]}
      title="Organisational Structure"
      lead="From the Ministry of Youth Affairs & Sports down to the individual volunteer."
      wide
    >
      <ol className="measure relative space-y-0">
        {levels.map((level, i) => (
          <li key={level.title} className="relative flex gap-4 pb-6 last:pb-0">
            {/* Connector line between levels */}
            {i < levels.length - 1 && (
              <span
                className="absolute top-8 bottom-0 left-4 w-px bg-ink-300"
                aria-hidden="true"
              />
            )}
            <span
              className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-600 text-sm font-bold text-paper"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <div className="pt-0.5">
              <h2 className="text-h4">{level.title}</h2>
              <p className="mt-1 text-sm text-ink-700">{level.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
