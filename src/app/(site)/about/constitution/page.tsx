import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { PdfChip } from "@/components/ui/pdf-chip";
import { getDocuments } from "@/server/repos";

export const metadata: Metadata = {
  title: "NSS Constitution",
  description: "The governing document of the National Service Scheme.",
};

export default async function ConstitutionPage() {
  const documents = await getDocuments();
  const constitution = documents.filter((d) => d.category === "Constitution");

  return (
    <PageShell
      crumbs={[{ label: "About", href: "/about/nss" }, { label: "NSS Constitution" }]}
      title="NSS Constitution & Manual"
      lead="The document governing how the scheme is organised, funded and run."
    >
      <Prose>
        <p>
          The NSS constitution and manual set out the scheme&rsquo;s objectives, the
          duties of the Programme Coordinator and Programme Officers, enrolment and
          service-hour requirements, the conduct of the Special Camping Programme, and
          the reporting each unit owes upward.
        </p>
        <p>
          Volunteers are expected to be familiar with the sections covering enrolment,
          service hours and camp conduct.
        </p>
      </Prose>

      <div className="mt-6 flex flex-wrap gap-2">
        {constitution.map((doc) => (
          <PdfChip
            key={doc.title}
            href={doc.href}
            label={doc.title}
            bytes={doc.bytes}
            pages={doc.pages}
          />
        ))}
      </div>

      <p className="mt-6 text-sm text-ink-500 italic">
        The document above is a placeholder entry. The NSS office uploads the current
        constitution and manual through the administration panel.
      </p>
    </PageShell>
  );
}
