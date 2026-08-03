import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { Callout, Card, CardBody } from "@/components/ui/card";
import { getWings } from "@/server/repos";

export const metadata: Metadata = {
  title: "Join NSS",
  description:
    "Enrolment in the National Service Scheme unit at NIT Hamirpur — eligibility, commitment and how to apply.",
};

export default async function JoinPage() {
  const wings = await getWings();
  return (
    <PageShell
      crumbs={[{ label: "Join NSS" }]}
      title="Join the NSS unit"
      lead="What enrolment involves, what you commit to, and how to apply."
      wide
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Prose>
            <h2>Who can enrol</h2>
            <p>
              Enrolment is open to students of NIT Hamirpur. The enrolment window,
              eligible years and the number of places available are announced by notice
              at the start of each session.
            </p>

            <h2>What you commit to</h2>
            <ul>
              <li>
                <strong>120 hours of service a year</strong> — or 240 hours across a
                two-year enrolment
              </li>
              <li>
                <strong>At least one Special Camping Programme</strong> — a seven-day
                residential camp in an adopted village
              </li>
              <li>
                Regular participation in the activities of the wing you are attached to
              </li>
              <li>Accurate reporting of the hours you log</li>
            </ul>

            <h2>What you get</h2>
            <ul>
              <li>A service certificate on completing your hours</li>
              <li>
                Recognition through the institute for sustained volunteer work
              </li>
              <li>
                Practical experience of community work that a classroom does not
                provide
              </li>
            </ul>

            <h2>Choosing a wing</h2>
            <p>
              You indicate a preferred wing when you apply. Most volunteers end up
              working across more than one over the year.
            </p>
            <ul>
              {wings.map((wing) => (
                <li key={wing.slug}>
                  <Link
                    href={`/programmes/${wing.slug}`}
                    className="text-navy-600 hover:underline"
                  >
                    {wing.name}
                  </Link>{" "}
                  — {wing.tagline}
                </li>
              ))}
            </ul>

            <h2>How to apply</h2>
            <p>
              When enrolment is open, an application form appears on this page and
              submissions go directly to the NSS office. Until then, watch the{" "}
              <Link href="/notices" className="text-navy-600 hover:underline">
                notices page
              </Link>{" "}
              for the announcement.
            </p>
          </Prose>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardBody>
              <h2 className="text-h4">Enrolment status</h2>
              <p className="mt-2 text-sm text-ink-700">
                The enrolment window is set by the NSS office from the administration
                panel. When it is open, the application form appears here.
              </p>
              <p className="mt-3 rounded-md border border-ink-300 bg-ink-100 px-3 py-2 text-sm font-medium text-ink-700">
                Currently closed
              </p>
            </CardBody>
          </Card>

          <Callout tone="info" title="Questions?">
            The{" "}
            <Link href="/faqs" className="text-navy-600 hover:underline">
              FAQs
            </Link>{" "}
            cover enrolment, hours and certificates. For anything else,{" "}
            <Link href="/contact" className="text-navy-600 hover:underline">
              contact the NSS office
            </Link>
            .
          </Callout>
        </aside>
      </div>
    </PageShell>
  );
}
