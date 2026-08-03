import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageEditor } from "@/components/admin/page-editor";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { can, requireUser } from "@/lib/auth/guard";
import { deletePageAction } from "@/server/admin/actions/pages";
import { readBlocks } from "@/server/admin/page-blocks";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditPagePage(props: PageProps<"/nssadmin/pages/[id]">) {
  const user = await requireUser();
  const { id } = await props.params;
  const { created } = await props.searchParams;

  const page = await requireDb().page.findUnique({ where: { id } });
  if (!page) notFound();

  return (
    <>
      <AdminPageHeader
        title={page.title}
        crumbs={[{ label: "Pages", href: "/nssadmin/pages" }, { label: "Edit" }]}
        action={<StatusBadge status={page.status} />}
      />

      {created && (
        <p role="status" className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success">
          Page created as a draft.
        </p>
      )}

      <PageEditor
        initial={{
          id: page.id,
          slug: page.slug,
          title: page.title,
          seoTitle: page.seoTitle ?? "",
          seoDescription: page.seoDescription ?? "",
          status: page.status,
          isSystem: page.isSystem,
          isDraft: page.status === "DRAFT",
          blocks: readBlocks(page.blocks),
        }}
      />

      {/* Deletion is offered only where it is actually permitted — a disabled
          button on a statutory page would just invite the question. */}
      {!page.isSystem && can.manageSettings(user) && (
        <section className="mt-10 max-w-3xl rounded-md border border-red-600 bg-paper p-4">
          <h2 className="text-h4 text-red-800">Delete this page</h2>
          <p className="mt-1 text-sm text-ink-700">
            Permanent. Anyone holding the link will get a 404.
          </p>
          <form action={deletePageAction} className="mt-3">
            <input type="hidden" name="id" value={page.id} />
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
