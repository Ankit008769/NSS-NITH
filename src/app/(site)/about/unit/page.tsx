import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { MediaSlot } from "@/components/ui/media-slot";
import { Callout } from "@/components/ui/card";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "NSS at NIT Hamirpur",
  description:
    "The National Service Scheme unit at the National Institute of Technology Hamirpur.",
};

export default function AboutUnitPage() {
  return (
    <PageShell
      crumbs={[
        { label: "About", href: "/about/nss" },
        { label: "NSS at NIT Hamirpur" },
      ]}
      title="NSS at NIT Hamirpur"
      lead="Our unit works in the schools, villages and hospitals around the campus."
      wide
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Prose>
            <p>
              The National Service Scheme unit of {siteConfig.institute} gives students
              a structured route into community work in and around Hamirpur district.
              Volunteers work through eight wings covering education, health, the
              environment, sanitation, disaster preparedness, digital literacy,
              women&rsquo;s empowerment and community outreach.
            </p>
            <p>
              Alongside year-round regular activities, the unit runs an annual seven-day
              Special Camping Programme in an adopted village, covering household
              surveys, sanitation work, health camps and adult literacy sessions.
            </p>

            <Callout tone="info" title="This page is a placeholder">
              The unit&rsquo;s history, volunteer strength, adopted villages and
              partner institutions will be entered by the NSS office through the
              administration panel. The structure below shows where that content will
              appear.
            </Callout>

            <h2>Our units</h2>
            <p>
              The scheme at NIT Hamirpur operates through numbered volunteer units,
              each in the charge of a Programme Officer, with the whole scheme
              coordinated by the Programme Coordinator.
            </p>

            <h2>What volunteers do</h2>
            <ul>
              <li>Weekly teaching sessions at nearby government schools</li>
              <li>Blood donation and health check-up camps</li>
              <li>Plantation drives and campus waste segregation</li>
              <li>Swachhata Pakhwada and village sanitation work</li>
              <li>Disaster response training and relief collection</li>
              <li>Digital literacy sessions for students and villagers</li>
              <li>Visits to orphanages and old-age homes in the district</li>
            </ul>

            <h2>Recognition</h2>
            <p>
              Volunteers who complete their service hours receive a certificate issued
              through the institute. Awards and recognitions received by the unit are
              listed under Achievements.
            </p>
          </Prose>
        </div>

        <aside className="space-y-4">
          <MediaSlot
            alt="NSS volunteers of NIT Hamirpur at a community programme"
            label="Unit photograph"
            ratio="4/3"
          />
          <MediaSlot
            alt="Special camping programme in an adopted village"
            label="Camp photograph"
            ratio="4/3"
          />
        </aside>
      </div>
    </PageShell>
  );
}
