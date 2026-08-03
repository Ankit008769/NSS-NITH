import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { PdfChip } from "@/components/ui/pdf-chip";
import { EmptyState } from "@/components/ui/empty-state";
import { getDocuments } from "@/server/repos";
import type { DocumentCategory } from "@/content/types";

export const metadata: Metadata = {
  title: "Reports & Documents",
  description:
    "Annual reports, camp reports, circulars and forms of the NSS unit at NIT Hamirpur.",
};

const ORDER: DocumentCategory[] = [
  "Annual Report",
  "Camp Report",
  "Circular",
  "Form",
  "Constitution",
  "Magazine",
];

export default async function ReportsPage() {
  const documents = await getDocuments();
  const grouped = ORDER.map((category) => ({
    category,
    items: documents
      .filter((d) => d.category === category)
      .sort((a, b) => (b.year ?? 0) - (a.year ?? 0)),
  })).filter((group) => group.items.length > 0);

  return (
    <PageShell
      crumbs={[{ label: "Reports & Documents" }]}
      title="Reports & Documents"
      lead="Annual reports, camp reports, circulars and the forms volunteers need."
      wide
    >
      <p className="mb-8 rounded-md border-l-4 border-navy-600 bg-navy-50 p-4 text-sm text-ink-700">
        The entries below are placeholders and their links are inactive. The NSS office
        uploads the actual documents through the administration panel. File type and
        size are always shown so you know what a download will cost before you tap it.
      </p>

      {grouped.length > 0 ? (
        <div className="space-y-10">
          {grouped.map((group) => (
            <section key={group.category}>
              <h2 className="mb-4 border-b-2 border-navy-600 pb-2 text-h2">
                {group.category}
              </h2>
              <ul className="divide-y divide-ink-300 border-t border-ink-300">
                {group.items.map((doc) => (
                  <li
                    key={doc.title}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-ink-900">{doc.title}</p>
                      {doc.year && (
                        <p className="mt-0.5 text-sm text-ink-500" data-tabular>
                          {doc.year}
                        </p>
                      )}
                    </div>
                    <PdfChip
                      href={doc.href}
                      label="Download"
                      bytes={doc.bytes}
                      pages={doc.pages}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="No documents published yet" />
      )}
    </PageShell>
  );
}
