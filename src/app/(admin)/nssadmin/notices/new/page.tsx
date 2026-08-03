import type { Metadata } from "next";

import { NoticeForm } from "@/components/admin/notice-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "New notice" };

export default async function NewNoticePage() {
  await requireUser();

  return (
    <>
      <AdminPageHeader
        title="New notice"
        crumbs={[{ label: "Notices", href: "/nssadmin/notices" }, { label: "New" }]}
        lead="This is saved as a draft. Nothing appears on the public site until you publish it."
      />
      <NoticeForm
        mode="create"
        initial={{
          slug: "",
          title: "",
          summary: "",
          body: "",
          category: "GENERAL",
          session: "",
          isPinned: false,
          publishAt: "",
          expireAt: "",
          isDraft: true,
        }}
      />
    </>
  );
}
