import type { Metadata } from "next";

import { AlbumForm } from "@/components/admin/album-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "New album" };

export default async function NewAlbumPage() {
  await requireUser();
  return (
    <>
      <AdminPageHeader
        title="New album"
        crumbs={[{ label: "Gallery albums", href: "/nssadmin/albums" }, { label: "New" }]}
        lead="Create the album first, then add photographs to it."
      />
      <AlbumForm
        initial={{ slug: "", title: "", date: "", description: "", status: "DRAFT", isDraft: true }}
      />
    </>
  );
}
