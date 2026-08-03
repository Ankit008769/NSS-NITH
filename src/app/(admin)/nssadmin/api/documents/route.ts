import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";

import { can, requireActor } from "@/lib/auth/guard";
import {
  guessPageCount,
  isPdf,
  MAX_DOCUMENT_BYTES,
} from "@/lib/media/documents";
import { getStorage } from "@/lib/media/storage";
import { writeAudit } from "@/server/admin/audit";

/**
 * Uploads a PDF and returns its stored location. The `Document` row is created
 * by the form action afterwards, so a failed upload leaves no orphan record.
 *
 * A Route Handler, not a Server Action, because reports routinely exceed the
 * 1 MB action body limit.
 */
export async function POST(request: Request): Promise<Response> {
  let actor;
  try {
    actor = await requireActor(can.publish);
  } catch {
    return NextResponse.json({ error: "Not permitted." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file was attached." }, { status: 400 });
  }
  if (file.size > MAX_DOCUMENT_BYTES) {
    return NextResponse.json(
      { error: `That file is larger than ${MAX_DOCUMENT_BYTES / 1024 / 1024} MB.` },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Checked against the bytes, not the browser-supplied Content-Type or the
  // filename — both are trivially wrong or forged.
  if (!isPdf(buffer)) {
    return NextResponse.json(
      { error: "That file is not a PDF. Reports must be uploaded as PDF." },
      { status: 400 },
    );
  }

  const key = `documents/${new Date().getFullYear()}/${randomUUID()}.pdf`;
  const stored = await getStorage().put(key, buffer, "application/pdf");

  await writeAudit({
    userId: actor.id,
    action: "upload",
    entity: "Document",
    after: { filename: file.name.slice(0, 200), bytes: stored.bytes },
  });

  return NextResponse.json({
    fileUrl: `/media/${key}`,
    bytes: stored.bytes,
    pages: guessPageCount(buffer),
  });
}
