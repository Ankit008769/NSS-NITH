import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AlbumForm } from "@/components/admin/album-form";
import { AlbumItems } from "@/components/admin/album-items";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { can, requireUser } from "@/lib/auth/guard";
import { deleteAlbumAction } from "@/server/admin/actions/albums";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Edit album" };

export default async function EditAlbumPage(props: PageProps<"/nssadmin/albums/[id]">) {
  const user = await requireUser();
  const { id } = await props.params;
  const { created } = await props.searchParams;

  const album = await requireDb().album.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: { order: "asc" },
        include: { media: { select: { id: true, url: true, alt: true, caption: true } } },
      },
    },
  });
  if (!album) notFound();

  return (
    <>
      <AdminPageHeader
        title={album.title}
        crumbs={[{ label: "Gallery albums", href: "/nssadmin/albums" }, { label: "Edit" }]}
        action={<StatusBadge status={album.status} />}
      />

      {created && (
        <p role="status" className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success">
          Album created. Add photographs below, then publish it.
        </p>
      )}

      {album.status === "PUBLISHED" && (
        <p className="mb-4">
          <Link href={`/gallery/${album.slug}`} className="font-semibold text-navy-600 hover:underline">
            View on the public site
          </Link>
        </p>
      )}

      <AlbumForm
        initial={{
          id: album.id,
          slug: album.slug,
          title: album.title,
          date: album.date ? album.date.toISOString().slice(0, 10) : "",
          description: album.description ?? "",
          status: album.status,
          isDraft: album.status === "DRAFT",
        }}
      />

      <AlbumItems
        albumId={album.id}
        items={album.items.map((i) => ({
          itemId: i.id,
          mediaId: i.mediaId,
          url: i.media.url,
          alt: i.media.alt,
          caption: i.media.caption ?? "",
          order: i.order,
          isCover: album.coverMediaId === i.mediaId,
        }))}
      />

      {can.deleteMedia(user) && (
        <section className="mt-10 max-w-3xl rounded-md border border-red-600 bg-paper p-4">
          <h2 className="text-h4 text-red-800">Delete this album</h2>
          <p className="mt-1 text-sm text-ink-700">
            Removes the album and its ordering. The photographs stay in the media
            library, because the same picture may be in use elsewhere on the site.
          </p>
          <form action={deleteAlbumAction} className="mt-3">
            <input type="hidden" name="id" value={album.id} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center rounded-md bg-red-600 px-5 font-semibold text-paper hover:bg-red-700"
            >
              Delete album
            </button>
          </form>
        </section>
      )}
    </>
  );
}
