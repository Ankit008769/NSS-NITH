"use server";

import { revalidatePath } from "next/cache";

import { can, requireActor } from "@/lib/auth/guard";
import { getStorage } from "@/lib/media/storage";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

/**
 * Media deletion, guarded by usage.
 *
 * Deleting an image that a notice, event or person still points at would blank
 * that page silently — the reference survives, the file does not. So the check
 * is a refusal with a list of what is using it, not a warning the user can click
 * through. Emptying the slot is the safe alternative and is offered instead.
 */
export async function deleteMediaAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.deleteMedia);
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing reference." };

  const db = requireDb();
  const media = await db.media.findUnique({
    where: { id },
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
  if (!media) return { error: "That image no longer exists." };

  const uses: string[] = [];
  const c = media._count;
  if (c.albumItems) uses.push(`${c.albumItems} gallery album${c.albumItems === 1 ? "" : "s"}`);
  if (c.albumCovers) uses.push(`${c.albumCovers} album cover${c.albumCovers === 1 ? "" : "s"}`);
  if (c.eventCovers) uses.push(`${c.eventCovers} event${c.eventCovers === 1 ? "" : "s"}`);
  if (c.personPhotos) uses.push(`${c.personPhotos} person profile${c.personPhotos === 1 ? "" : "s"}`);
  if (c.heroSlides) uses.push(`${c.heroSlides} home page slide${c.heroSlides === 1 ? "" : "s"}`);
  if (c.achievements) uses.push(`${c.achievements} achievement${c.achievements === 1 ? "" : "s"}`);

  if (uses.length > 0) {
    return {
      error: `This image is still used by ${uses.join(", ")}. Remove it from those first, or use "Empty this slot" to clear just the photograph.`,
    };
  }

  if (media.url) {
    // Both encodings written at upload time.
    const base = media.url.replace(/^\/media\//, "").replace(/\.avif$/, "");
    const storage = getStorage();
    await Promise.all([
      storage.delete(`${base}.avif`).catch(() => {}),
      storage.delete(`${base}.webp`).catch(() => {}),
    ]);
  }

  await db.media.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: "Media",
    entityId: id,
    before: { alt: media.alt, filename: media.filename, url: media.url },
  });

  revalidatePath("/nssadmin/media");
  return { notice: "Image deleted." };
}

/**
 * Clears the file but keeps the slot and its alt text.
 *
 * This is what an editor almost always wants: the wrong photograph went up, the
 * page still needs a photograph there. The public page falls back to the
 * labelled placeholder rather than breaking.
 */
export async function emptyMediaSlotAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.deleteMedia);
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing reference." };

  const db = requireDb();
  const media = await db.media.findUnique({ where: { id } });
  if (!media) return { error: "That slot no longer exists." };
  if (!media.url) return { notice: "That slot is already empty." };

  const base = media.url.replace(/^\/media\//, "").replace(/\.avif$/, "");
  const storage = getStorage();
  await Promise.all([
    storage.delete(`${base}.avif`).catch(() => {}),
    storage.delete(`${base}.webp`).catch(() => {}),
  ]);

  await db.media.update({
    where: { id },
    data: { url: null, filename: null, mime: null, bytes: null, width: null, height: null },
  });

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "Media",
    entityId: id,
    before: { url: media.url },
    after: { url: null, reason: "slot emptied" },
  });

  revalidatePath("/nssadmin/media");
  revalidatePath("/", "layout");
  return { notice: "Photograph removed. The slot and its description are still there." };
}
