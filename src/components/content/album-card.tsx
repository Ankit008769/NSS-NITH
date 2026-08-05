import Link from "next/link";
import { MediaSlot } from "@/components/ui/media-slot";
import type { Album } from "@/content/types";
import { formatDate } from "@/lib/utils";

export function AlbumCard({ album }: { album: Album }) {
  return (
    <li>
      <Link
        href={`/gallery/${album.slug}`}
        className="hover-lift group block overflow-hidden rounded-md border border-ink-300 bg-paper shadow-card hover:border-navy-600"
      >
        <MediaSlot
          alt={album.cover?.alt ?? `Cover photograph for the album ${album.title}`}
          media={album.cover}
          ratio="4/3"
          rounded={false}
          className="border-0 border-b"
        />
        <div className="p-3">
          <p className="font-semibold text-navy-700 group-hover:underline">
            {album.title}
          </p>
          <p className="mt-1 text-sm text-ink-500" data-tabular>
            {formatDate(album.date)} · {album.items.length} photographs
          </p>
        </div>
      </Link>
    </li>
  );
}
