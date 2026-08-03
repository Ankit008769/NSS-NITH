import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { Callout } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Regular Activities",
  description:
    "Year-round NSS activities making up a volunteer's 120 annual service hours.",
};

export default function RegularActivitiesPage() {
  return (
    <PageShell
      crumbs={[
        { label: "Programmes", href: "/programmes" },
        { label: "Regular Activities" },
      ]}
      title="Regular Activities"
      lead="The year-round work that makes up a volunteer's 120 annual service hours."
    >
      <Prose>
        <p>
          Regular activities are the sustained, week-to-week part of the scheme, as
          distinct from the annual residential camp. They are what most of a
          volunteer&rsquo;s service hours are earned through.
        </p>

        <h2>The 120-hour commitment</h2>
        <p>
          Each enrolled volunteer completes <strong>120 hours of service a year</strong>
          , or 240 hours across a two-year enrolment. Hours are recorded against
          specific activities and verified by the Programme Officer of the volunteer’s
          unit.
        </p>

        <Callout tone="info" title="Recording your hours">
          Hours are currently reported on the prescribed format available under Reports
          &amp; Documents. An online service-hours portal is planned — see the roadmap
          in the project documentation.
        </Callout>

        <h2>Typical regular activities</h2>
        <ul>
          <li>Weekly teaching sessions at nearby government schools</li>
          <li>Blood donation and health check-up camps</li>
          <li>Plantation drives and campus waste segregation</li>
          <li>Cleanliness and sanitation drives</li>
          <li>Digital literacy sessions</li>
          <li>Visits to orphanages and old-age homes</li>
          <li>Awareness rallies and street plays</li>
          <li>Relief material collection during district emergencies</li>
        </ul>

        <h2>How activities are assigned</h2>
        <p>
          Volunteers indicate a preferred wing at enrolment and are attached to a unit
          under a Programme Officer. Most volunteers work across more than one wing over
          the course of a year.
        </p>

        <p className="text-sm text-ink-500 italic">
          This page is editable from the administration panel. The NSS office will
          replace this text with the unit&rsquo;s current activity plan.
        </p>
      </Prose>
    </PageShell>
  );
}
