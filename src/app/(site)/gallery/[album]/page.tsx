import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { MediaSlot } from "@/components/ui/media-slot";
import { getAlbum, getAlbums, getEvent } from "@/server/repos";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  return (await getAlbums()).map((a) => ({ album: a.slug }));
}

export async function generateMetadata(
  props: PageProps<"/gallery/[album]">,
): Promise<Metadata> {
  const { album: slug } = await props.params;
  const album = await getAlbum(slug);
  if (!album) return { title: "Album not found" };
  return { title: album.title, description: album.description };
}

export default async function AlbumPage(props: PageProps<"/gallery/[album]">) {
  const { album: slug } = await props.params;
  const album = await getAlbum(slug);
  if (!album) notFound();

  const event = album.eventSlug ? await getEvent(album.eventSlug) : null;

  return (
    <PageShell
      crumbs={[{ label: "Gallery", href: "/gallery" }, { label: album.title }]}
      title={album.title}
      lead={album.description}
      wide
    >
      <p className="text-sm text-ink-500" data-tabular>
        <time dateTime={album.date}>{formatDate(album.date)}</time> ·{" "}
        {album.items.length} photographs
        {event && (
          <>
            {" · "}
            <Link
              href={`/events/${event.slug}`}
              className="text-navy-600 hover:underline"
            >
              {event.title}
            </Link>
          </>
        )}
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {album.items.map((item, i) => (
          <li key={i}>
            <MediaSlot
              alt={item.alt}
              media={item}
              ratio="4/3"
              label={`Photograph ${i + 1}`}
            />
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
