import type { Metadata } from "next";
import Link from "next/link";
import { AlbumCard } from "@/components/content/album-card";
import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { getAlbums } from "@/server/repos";

export const metadata: Metadata = {
  title: "Photo Gallery",
  description: "Photographs from NSS activities at NIT Hamirpur, organised by album.",
};

export default async function GalleryPage() {
  const albums = await getAlbums();
  return (
    <PageShell
      crumbs={[{ label: "Gallery" }]}
      title="Photo Gallery"
      lead="Albums from camps, drives and outreach activities."
      wide
    >
      <p className="mb-6 rounded-md border-l-4 border-navy-600 bg-navy-50 p-4 text-sm text-ink-700">
        No photographs have been uploaded yet. Each album below shows the number of
        image positions reserved for it — the NSS office uploads the actual photographs
        through the administration panel, where alt text is required for every image.
      </p>

      {albums.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {albums.map((album) => (
            <AlbumCard key={album.slug} album={album} />
          ))}
        </ul>
      ) : (
        <EmptyState title="No albums yet" />
      )}

      <p className="mt-8 text-sm text-ink-500">
        Looking for video?{" "}
        <Link href="/gallery/videos" className="text-navy-600 hover:underline">
          Go to videos
        </Link>
        .
      </p>
    </PageShell>
  );
}
