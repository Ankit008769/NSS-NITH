import type { Metadata } from "next";

import { MediaUploader } from "@/components/admin/media-uploader";
import { AdminPageHeader } from "@/components/admin/page-header";
import { can, requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Media library" };

export default async function MediaPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const { q } = await props.searchParams;

  const media = await requireDb().media.findMany({
    where: q
      ? {
          OR: [
            { alt: { contains: q, mode: "insensitive" } },
            { label: { contains: q, mode: "insensitive" } },
            { filename: { contains: q, mode: "insensitive" } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    take: 120,
    include: {
      _count: {
        select: {
          albumItems: true,
          albumCovers: true,
          eventCovers: true,
          personPhotos: true,
          heroSlides: true,
          achievements: true,
        },
      },
    },
  });

  const empty = media.filter((m) => !m.url).length;

  return (
    <>
      <AdminPageHeader
        title="Media library"
        crumbs={[{ label: "Media" }]}
        lead="Every image slot on the website. A slot exists as soon as something needs a picture; the photograph itself is uploaded here."
      />

      <div className="mb-5 rounded-md border border-navy-300 bg-navy-50 px-4 py-3 text-sm text-navy-800">
        <strong>{empty}</strong> {empty === 1 ? "slot is" : "slots are"} still waiting
        for a photograph. Until one is uploaded, the public site shows a labelled
        placeholder rather than a broken or stock image.
      </div>

      <form action="/nssadmin/media" method="get" role="search" className="mb-5 flex max-w-md gap-2">
        <label htmlFor="q" className="sr-only">
          Search media by description
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q ?? ""}
          placeholder="Search descriptions…"
          className="min-h-11 w-full rounded-md border border-ink-300 bg-paper px-3 text-body"
        />
        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
        >
          Search
        </button>
      </form>

      {media.length === 0 ? (
        <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          Nothing here yet.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((m) => {
            const uses =
              m._count.albumItems +
              m._count.albumCovers +
              m._count.eventCovers +
              m._count.personPhotos +
              m._count.heroSlides +
              m._count.achievements;
            return (
              <li
                key={m.id}
                className="flex flex-col rounded-md border border-ink-300 bg-paper p-4"
              >
                <MediaUploader
                  mediaId={m.id}
                  alt={m.alt}
                  url={m.url}
                  width={m.width}
                  height={m.height}
                  canDelete={can.deleteMedia(user)}
                />
                <p className="mt-2 text-xs text-ink-500">
                  {uses === 0
                    ? "Not used anywhere"
                    : `Used in ${uses} ${uses === 1 ? "place" : "places"}`}
                  {m.label && ` · ${m.label}`}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
