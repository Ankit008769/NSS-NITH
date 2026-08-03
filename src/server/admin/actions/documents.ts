"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can, requireActor } from "@/lib/auth/guard";
import { getStorage } from "@/lib/media/storage";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

/** Mirrors the DocCategory enum in prisma/schema.prisma. */
const CATEGORIES = [
  "ANNUAL_REPORT",
  "CAMP_REPORT",
  "CIRCULAR",
  "FORM",
  "CONSTITUTION",
  "MAGAZINE",
  "OTHER",
] as const;

const schema = z.object({
  title: z.string().trim().min(3, "Give the document a title.").max(250),
  category: z.enum(CATEGORIES),
  year: z.string().trim().optional(),
  fileUrl: z.string().trim().min(1, "Upload the PDF first."),
  bytes: z.string().trim(),
  pages: z.string().trim().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

const intOrNull = (v: string | undefined): number | null => {
  if (!v?.trim()) return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
};

function read(formData: FormData) {
  return schema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    year: formData.get("year") ?? undefined,
    fileUrl: formData.get("fileUrl"),
    bytes: formData.get("bytes") ?? "0",
    pages: formData.get("pages") ?? undefined,
    status: formData.get("status") ?? "PUBLISHED",
  });
}

const refresh = () => {
  revalidatePath("/reports");
  revalidatePath("/archive");
};

export async function saveDocumentAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.publish);
  const parsed = read(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;
  const id = String(formData.get("id") ?? "");

  const data = {
    title: d.title,
    category: d.category,
    year: intOrNull(d.year),
    fileUrl: d.fileUrl,
    bytes: intOrNull(d.bytes) ?? 0,
    pages: intOrNull(d.pages),
    status: d.status,
  };

  const db = requireDb();

  if (id) {
    const before = await db.document.findUnique({ where: { id } });
    if (!before) return { error: "That document no longer exists." };

    // Replacing the file leaves the old PDF orphaned in storage; remove it so
    // the reports library does not silently accumulate superseded versions that
    // are still reachable by anyone holding the old link.
    if (before.fileUrl !== data.fileUrl) {
      const oldKey = before.fileUrl.replace(/^\/media\//, "");
      await getStorage().delete(oldKey).catch(() => {});
    }

    await db.document.update({ where: { id }, data });
    await writeAudit({
      userId: actor.id,
      action: "update",
      entity: "Document",
      entityId: id,
      before: { title: before.title, status: before.status },
      after: { title: data.title, status: data.status },
    });
    refresh();
    return { notice: "Saved." };
  }

  const created = await db.document.create({ data, select: { id: true } });
  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: "Document",
    entityId: created.id,
    after: { title: data.title, category: data.category },
  });
  refresh();

  redirect(`/nssadmin/documents/${created.id}?created=1`);
}

export async function deleteDocumentAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.deleteMedia);
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = requireDb();
  const before = await db.document.findUnique({ where: { id } });
  if (!before) return;

  await db.document.delete({ where: { id } });
  await getStorage()
    .delete(before.fileUrl.replace(/^\/media\//, ""))
    .catch(() => {});

  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: "Document",
    entityId: id,
    before: { title: before.title, fileUrl: before.fileUrl },
  });

  refresh();
  redirect("/nssadmin/documents?deleted=1");
}
