import type { Metadata } from "next";

import { PageEditor } from "@/components/admin/page-editor";
import { AdminPageHeader } from "@/components/admin/page-header";
import { can, requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "New page" };

export default async function NewPagePage() {
  const user = await requireUser();
  if (!can.publish(user)) {
    return (
      <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
        You do not have permission to create pages.
      </p>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="New page"
        crumbs={[{ label: "Pages", href: "/nssadmin/pages" }, { label: "New" }]}
      />
      <PageEditor
        initial={{
          slug: "", title: "", seoTitle: "", seoDescription: "",
          status: "DRAFT", isSystem: false, isDraft: true, blocks: [],
        }}
      />
    </>
  );
}
