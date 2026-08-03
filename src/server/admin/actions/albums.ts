"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { can, requireActor } from "@/lib/auth/guard";
import { slugify, uniqueSlug } from "@/lib/slug";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

const schema = z.object({
  title: z.string().trim().min(3, "Give the album a title.").max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, "The web address may use lowercase letters, numbers and hyphens only.")
    .max(80)
    .optional(),
  date: z.string().trim().optional(),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

const toDate = (v: string | undefined): Date | null => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

function refresh(slug?: string): void {
  revalidatePath("/gallery");
  revalidatePath("/");
  if (slug) revalidatePath(`/gallery/${slug}`);
}

export async function saveAlbumAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor();
  const parsed = schema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") ?? undefined,
    date: formData.get("date") ?? undefined,
    description: formData.get("description") ?? undefined,
    status: formData.get("status") ?? "DRAFT",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;
  const id = String(formData.get("id") ?? "");
  const db = requireDb();

  if (id) {
    const before = await db.album.findUnique({ where: { id } });
    if (!before) return { error: "That album no longer exists." };

    // Publishing fixes the address: /gallery/<slug> may already be shared.
    const slug =
      before.status === "DRAFT" && d.slug
        ? uniqueSlug(
            slugify(d.slug),
            new Set(
              (
                await db.album.findMany({
                  where: { id: { not: id } },
                  select: { slug: true },
                })
              ).map((a) => a.slug),
            ),
          )
        : before.slug;

    const updated = await db.album.update({
      where: { id },
      data: {
        slug,
        title: d.title,
        date: toDate(d.date),
        description: d.description || null,
        status: d.status,
      },
    });

    await writeAudit({
      userId: actor.id,
      action: "update",
      entity: "Album",
      entityId: id,
      before: { title: before.title, status: before.status },
      after: { title: updated.title, status: updated.status },
    });
    refresh(updated.slug);
    if (before.slug !== updated.slug) refresh(before.slug);
    return { notice: "Saved." };
  }

  const taken = new Set(
    (await db.album.findMany({ select: { slug: true } })).map((a) => a.slug),
  );
  const created = await db.album.create({
    data: {
      slug: uniqueSlug(slugify(d.slug || d.title), taken),
      title: d.title,
      date: toDate(d.date),
      description: d.description || null,
      status: "DRAFT",
    },
    select: { id: true },
  });

  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: "Album",
    entityId: created.id,
    after: { title: d.title },
  });

  redirect(`/nssadmin/albums/${created.id}?created=1`);
}

export async function deleteAlbumAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.deleteMedia);
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = requireDb();
  const before = await db.album.findUnique({ where: { id } });
  if (!before) return;

  // Only the album and its item links go. The Media rows survive, because the
  // same photograph may be an event cover or a portrait elsewhere — deleting
  // those here would blank out unrelated pages.
  await db.album.delete({ where: { id } });

  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: "Album",
    entityId: id,
    before: { slug: before.slug, title: before.title },
  });

  refresh(before.slug);
  redirect("/nssadmin/albums?deleted=1");
}

/** Per-image alt text and caption. Alt lives on Media, so it follows the image. */
export async function updateAlbumItemAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor();
  const itemId = String(formData.get("itemId") ?? "");
  const alt = String(formData.get("alt") ?? "").trim();
  const caption = String(formData.get("caption") ?? "").trim();

  if (!itemId) return { error: "Missing reference." };
  if (!alt) {
    return { error: "Every photograph needs a description — it cannot be left blank." };
  }

  const db = requireDb();
  const item = await db.albumItem.findUnique({
    where: { id: itemId },
    include: { album: { select: { slug: true } } },
  });
  if (!item) return { error: "That photograph is no longer in the album." };

  await db.media.update({
    where: { id: item.mediaId },
    data: { alt, caption: caption || null },
  });

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "Media",
    entityId: item.mediaId,
    after: { alt, caption },
  });

  refresh(item.album.slug);
  return { notice: "Saved." };
}

/** Moves one photograph up or down by swapping `order` with its neighbour. */
export async function reorderAlbumItemAction(formData: FormData): Promise<void> {
  await requireActor();
  const itemId = String(formData.get("itemId") ?? "");
  const direction = String(formData.get("direction") ?? "");
  if (!itemId || (direction !== "up" && direction !== "down")) return;

  const db = requireDb();
  const item = await db.albumItem.findUnique({
    where: { id: itemId },
    include: { album: { select: { slug: true } } },
  });
  if (!item) return;

  const neighbour = await db.albumItem.findFirst({
    where:
      direction === "up"
        ? { albumId: item.albumId, order: { lt: item.order } }
        : { albumId: item.albumId, order: { gt: item.order } },
    orderBy: { order: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbour) return;

  // Swapped in a transaction: a half-applied swap would leave two photographs
  // claiming the same position, and the album order would be arbitrary.
  await db.$transaction([
    db.albumItem.update({ where: { id: item.id }, data: { order: neighbour.order } }),
    db.albumItem.update({ where: { id: neighbour.id }, data: { order: item.order } }),
  ]);

  refresh(item.album.slug);
}

export async function removeAlbumItemAction(formData: FormData): Promise<void> {
  const actor = await requireActor();
  const itemId = String(formData.get("itemId") ?? "");
  if (!itemId) return;

  const db = requireDb();
  const item = await db.albumItem.findUnique({
    where: { id: itemId },
    include: { album: { select: { slug: true } } },
  });
  if (!item) return;

  // Removes the photograph from this album only; the Media row stays in the
  // library and any other use of it is untouched.
  await db.albumItem.delete({ where: { id: itemId } });

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "Album",
    entityId: item.albumId,
    before: { removedMediaId: item.mediaId },
  });

  refresh(item.album.slug);
}

export async function setAlbumCoverAction(formData: FormData): Promise<void> {
  await requireActor();
  const albumId = String(formData.get("albumId") ?? "");
  const mediaId = String(formData.get("mediaId") ?? "");
  if (!albumId || !mediaId) return;

  const db = requireDb();
  const album = await db.album.update({
    where: { id: albumId },
    data: { coverMediaId: mediaId },
    select: { slug: true },
  });

  refresh(album.slug);
}
