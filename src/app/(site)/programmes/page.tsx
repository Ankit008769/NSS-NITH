import type { Metadata } from "next";
import { WingTile } from "@/components/content/wing-tile";
import { PageShell } from "@/components/layout/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { getWings } from "@/server/repos";

export const metadata: Metadata = {
  title: "Programmes",
  description:
    "The eight wings the NSS unit at NIT Hamirpur organises its work through.",
};

export default async function ProgrammesPage() {
  const wings = await getWings();
  return (
    <PageShell
      crumbs={[{ label: "Programmes" }]}
      title="Programmes & Wings"
      lead="Our work is organised into eight wings, plus year-round regular activities and the annual Special Camping Programme."
      wide
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {wings.map((wing) => (
          <WingTile key={wing.slug} wing={wing} />
        ))}
      </ul>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardBody>
            <h2 className="text-h3">Regular Activities</h2>
            <p className="mt-2 text-sm text-ink-700">
              The year-round work that makes up a volunteer&rsquo;s 120 annual service
              hours — weekly teaching, camps, drives and outreach.
            </p>
            <ButtonLink
              href="/programmes/regular"
              variant="secondary"
              size="sm"
              className="mt-4"
            >
              Read more
            </ButtonLink>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h2 className="text-h3">Special Camping Programme</h2>
            <p className="mt-2 text-sm text-ink-700">
              A seven-day residential camp in an adopted village — surveys, sanitation,
              health camps and adult literacy work.
            </p>
            <ButtonLink
              href="/programmes/special-camping"
              variant="secondary"
              size="sm"
              className="mt-4"
            >
              Read more
            </ButtonLink>
          </CardBody>
        </Card>
      </div>
    </PageShell>
  );
}
