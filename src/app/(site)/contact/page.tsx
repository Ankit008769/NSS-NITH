import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardBody, Callout } from "@/components/ui/card";
import { getContact } from "@/server/repos/settings";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact the National Service Scheme office at NIT Hamirpur.",
};

export default async function ContactPage() {
  // Editable under Settings; falls back to lib/site-config.ts.
  const contact = await getContact();
  return (
    <PageShell
      crumbs={[{ label: "Contact Us" }]}
      title="Contact Us"
      lead="The NSS office at NIT Hamirpur."
      wide
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardBody>
            <h2 className="text-h3">NSS Office</h2>
            <address className="mt-3 space-y-2 text-ink-700 not-italic">
              <p>{contact.office}</p>
              <p>{contact.address}</p>
              <p>
                <span className="text-ink-500">Email: </span>
                <a
                  href={`mailto:${contact.email}`}
                  className="text-navy-600 hover:underline"
                >
                  {contact.email}
                </a>
              </p>
              <p>
                <span className="text-ink-500">Phone: </span>
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="text-navy-600 hover:underline"
                  data-tabular
                >
                  {contact.phone}
                </a>
              </p>
            </address>

            <p className="mt-4 text-sm text-ink-500 italic">
              Contact details are placeholders until confirmed by the NSS office and
              entered through the administration panel.
            </p>
          </CardBody>
        </Card>

        <div className="space-y-6">
          {/* GIGW requires a named, accountable Web Information Manager. */}
          <Card>
            <CardBody>
              <h2 className="text-h3">Web Information Manager</h2>
              <p className="mt-2 text-sm text-ink-700">
                Guidelines for Indian Government Websites and Apps require a named
                officer accountable for the content of this website. That name is set
                by the NSS office in the administration panel and appears here.
              </p>
              <p className="mt-3 rounded-md border border-ink-300 bg-ink-100 px-3 py-2 text-sm text-ink-700">
                To be designated
              </p>
            </CardBody>
          </Card>

          <Callout tone="info" title="Feedback about this website">
            Problems with accessibility, broken links or incorrect information should go
            through the feedback form, which reaches the same office.
          </Callout>

          <Card>
            <CardBody>
              <h2 className="text-h3">Location</h2>
              <div className="mt-3 flex aspect-[4/3] items-center justify-center rounded-md border border-dashed border-ink-300 bg-ink-100">
                <p className="px-6 text-center text-sm text-ink-700">
                  Map embed
                  <br />
                  <span className="text-xs">
                    Added from the administration panel, sandboxed to an allowlist
                  </span>
                </p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
