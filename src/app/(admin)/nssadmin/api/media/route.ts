import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";

import { requireActor } from "@/lib/auth/guard";
import {
  ImageRejected,
  MAX_IMAGE_BYTES,
  processImage,
} from "@/lib/media/process";
import { getStorage } from "@/lib/media/storage";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

/**
 * Media upload.
 *
 * A Route Handler rather than a Server Action, because actions are capped at a
 * 1 MB request body by default and photographs are routinely larger. This is
 * still an authenticated endpoint — `requireActor()` runs before anything reads
 * the body.
 */
export async function POST(request: Request): Promise<Response> {
  let actor;
  try {
    actor = await requireActor();
  } catch {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Malformed upload." }, { status: 400 });
  }

  const file = form.get("file");
  const alt = String(form.get("alt") ?? "").trim();
  const mediaId = String(form.get("mediaId") ?? "").trim();
  /** When present, the new image is appended to this album in the same request. */
  const albumId = String(form.get("albumId") ?? "").trim();

  // Alt text is mandatory at the API, not merely in the form. The form is a
  // convenience; this is the rule (WCAG 1.1.1, doc 04 §1).
  if (!alt) {
    return NextResponse.json(
      { error: "Describe the photograph before uploading it." },
      { status: 400 },
    );
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file was attached." }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: `That file is larger than ${MAX_IMAGE_BYTES / 1024 / 1024} MB.` },
      { status: 413 },
    );
  }

  const input = Buffer.from(await file.arrayBuffer());

  let processed;
  try {
    processed = await processImage(input);
  } catch (error) {
    // Only our own vetted messages reach the client; anything else is logged
    // and generalised, so decoder internals never leak.
    if (error instanceof ImageRejected) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("[media] unexpected processing failure", error);
    return NextResponse.json(
      { error: "Could not process that image." },
      { status: 400 },
    );
  }

  const storage = getStorage();
  const id = randomUUID();
  const prefix = `${new Date().getFullYear()}/${id}`;

  const [avif] = await Promise.all([
    storage.put(`${prefix}.avif`, processed.avif, "image/avif"),
    storage.put(`${prefix}.webp`, processed.webp, "image/webp"),
  ]);

  const db = requireDb();
  const data = {
    alt,
    url: `/media/${prefix}.avif`,
    filename: file.name.slice(0, 200),
    mime: "image/avif",
    bytes: avif.bytes,
    width: processed.width,
    height: processed.height,
    uploadedById: actor.id,
  };

  // Uploading into an existing slot fills the placeholder that a notice, event
  // or person is already pointing at, so the public page picks it up with no
  // further wiring.
  const media = mediaId
    ? await db.media.update({ where: { id: mediaId }, data })
    : await db.media.create({ data });

  if (albumId) {
    // Appended to the end. `order` is derived from the current maximum rather
    // than from a count, so removing an item mid-album does not cause the next
    // upload to collide with an existing position.
    const last = await db.albumItem.findFirst({
      where: { albumId },
      orderBy: { order: "desc" },
      select: { order: true },
    });
    await db.albumItem.upsert({
      where: { albumId_mediaId: { albumId, mediaId: media.id } },
      create: { albumId, mediaId: media.id, order: (last?.order ?? -1) + 1 },
      update: {},
    });
  }

  await writeAudit({
    userId: actor.id,
    action: "upload",
    entity: "Media",
    entityId: media.id,
    after: { filename: data.filename, bytes: data.bytes, alt },
  });

  return NextResponse.json({
    id: media.id,
    url: media.url,
    width: media.width,
    height: media.height,
  });
}
