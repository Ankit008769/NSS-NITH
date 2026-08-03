import type { Metadata } from "next";

import { DocumentForm } from "@/components/admin/document-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { can, requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Add document" };

export default async function NewDocumentPage() {
  const user = await requireUser();
  if (!can.publish(user)) {
    return (
      <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
        You do not have permission to add documents.
      </p>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="Add document"
        crumbs={[
          { label: "Reports & documents", href: "/nssadmin/documents" },
          { label: "Add" },
        ]}
        lead="Upload the PDF first, then fill in the details."
      />
      <DocumentForm
        initial={{
          title: "", category: "ANNUAL_REPORT", year: "",
          fileUrl: "", bytes: "", pages: "", status: "PUBLISHED",
        }}
      />
    </>
  );
}
