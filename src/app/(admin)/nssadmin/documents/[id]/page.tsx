import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DocumentForm } from "@/components/admin/document-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { can, requireUser } from "@/lib/auth/guard";
import { deleteDocumentAction } from "@/server/admin/actions/documents";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit document" };

export default async function EditDocumentPage(
  props: PageProps<"/nssadmin/documents/[id]">,
) {
  const user = await requireUser();
  const { id } = await props.params;
  const { created } = await props.searchParams;

  const doc = await requireDb().document.findUnique({ where: { id } });
  if (!doc) notFound();

  return (
    <>
      <AdminPageHeader
        title={doc.title}
        crumbs={[
          { label: "Reports & documents", href: "/nssadmin/documents" },
          { label: "Edit" },
        ]}
      />

      {created && (
        <p role="status" className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success">
          Document added.
        </p>
      )}

      <DocumentForm
        initial={{
          id: doc.id,
          title: doc.title,
          category: doc.category,
          year: doc.year?.toString() ?? "",
          fileUrl: doc.fileUrl,
          bytes: doc.bytes.toString(),
          pages: doc.pages?.toString() ?? "",
          status: doc.status,
        }}
      />

      {can.deleteMedia(user) && (
        <section className="mt-10 max-w-3xl rounded-md border border-red-600 bg-paper p-4">
          <h2 className="text-h4 text-red-800">Delete this document</h2>
          <p className="mt-1 text-sm text-ink-700">
            Removes the record and the PDF itself. Anyone holding a direct link will
            get a 404. Set the status to Archived instead if the link should keep working.
          </p>
          <form action={deleteDocumentAction} className="mt-3">
            <input type="hidden" name="id" value={doc.id} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-md bg-red-600 px-5 font-semibold text-paper hover:bg-red-700"
            >
              Delete permanently
            </button>
          </form>
        </section>
      )}
    </>
  );
}
