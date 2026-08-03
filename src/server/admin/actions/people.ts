"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { can, requireActor } from "@/lib/auth/guard";
import { writeAudit } from "@/server/admin/audit";
import { revalidatePeople } from "@/server/admin/revalidate";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

const ROLES = [
  "COORDINATOR",
  "PROGRAMME_OFFICER",
  "COUNCIL",
  "VOLUNTEER",
  "ALUMNI",
] as const;

const personSchema = z.object({
  name: z.string().trim().min(2, "Enter the person's name.").max(120),
  role: z.enum(ROLES),
  designation: z.string().trim().min(2, "Enter a designation.").max(150),
  department: z.string().trim().max(150).optional(),
  session: z.string().trim().max(20).optional(),
  unit: z.string().trim().max(50).optional(),
  branch: z.string().trim().max(100).optional(),
  rollNumber: z.string().trim().max(30).optional(),
  email: z.union([z.email("That email address is not valid."), z.literal("")]).optional(),
  phone: z.string().trim().max(20).optional(),
  order: z.coerce.number().int().min(0).max(9999),
  isPublic: z.coerce.boolean(),
  showContact: z.coerce.boolean(),
  photoAlt: z.string().trim().max(300).optional(),
});

function readForm(formData: FormData) {
  return personSchema.safeParse({
    name: formData.get("name"),
    role: formData.get("role"),
    designation: formData.get("designation"),
    department: formData.get("department") ?? undefined,
    session: formData.get("session") ?? undefined,
    unit: formData.get("unit") ?? undefined,
    branch: formData.get("branch") ?? undefined,
    rollNumber: formData.get("rollNumber") ?? undefined,
    email: formData.get("email") ?? undefined,
    phone: formData.get("phone") ?? undefined,
    order: formData.get("order") ?? 0,
    isPublic: formData.get("isPublic") === "on",
    showContact: formData.get("showContact") === "on",
    photoAlt: formData.get("photoAlt") ?? undefined,
  });
}

/**
 * A person always gets a photo *slot*, never a photograph. The slot carries the
 * alt text that describes the portrait that belongs there; the file arrives later
 * through the media library. See the Media model note in prisma/schema.prisma.
 */
async function upsertPhotoSlot(
  db: ReturnType<typeof requireDb>,
  existingId: string | null,
  alt: string,
): Promise<string> {
  if (existingId) {
    await db.media.update({ where: { id: existingId }, data: { alt } });
    return existingId;
  }
  const created = await db.media.create({ data: { alt, label: "Portrait" } });
  return created.id;
}

export async function createPersonAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.editOthers);
  const parsed = readForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;

  const db = requireDb();
  const photoId = await upsertPhotoSlot(
    db,
    null,
    d.photoAlt || `Portrait of ${d.name}`,
  );

  const created = await db.person.create({
    data: {
      name: d.name,
      role: d.role,
      designation: d.designation,
      department: d.department || null,
      session: d.session || null,
      unit: d.unit || null,
      branch: d.branch || null,
      rollNumber: d.rollNumber || null,
      email: d.email || null,
      phone: d.phone || null,
      order: d.order,
      isPublic: d.isPublic,
      showContact: d.showContact,
      photoId,
    },
  });

  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: "Person",
    entityId: created.id,
    after: { name: d.name, role: d.role },
  });

  revalidatePeople();
  redirect(`/nssadmin/people/${created.id}?created=1`);
}

export async function updatePersonAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.editOthers);
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing reference." };

  const parsed = readForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;

  const db = requireDb();
  const before = await db.person.findUnique({ where: { id } });
  if (!before) return { error: "That person is no longer in the roster." };

  const photoId = await upsertPhotoSlot(
    db,
    before.photoId,
    d.photoAlt || `Portrait of ${d.name}`,
  );

  await db.person.update({
    where: { id },
    data: {
      name: d.name,
      role: d.role,
      designation: d.designation,
      department: d.department || null,
      session: d.session || null,
      unit: d.unit || null,
      branch: d.branch || null,
      rollNumber: d.rollNumber || null,
      email: d.email || null,
      phone: d.phone || null,
      order: d.order,
      isPublic: d.isPublic,
      showContact: d.showContact,
      photoId,
    },
  });

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "Person",
    entityId: id,
    before: { name: before.name, role: before.role, isPublic: before.isPublic },
    after: { name: d.name, role: d.role, isPublic: d.isPublic },
  });

  revalidatePeople();
  return { notice: "Saved." };
}

export async function deletePersonAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.deleteMedia);
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = requireDb();
  const before = await db.person.findUnique({ where: { id } });
  if (!before) return;

  await db.person.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: "Person",
    entityId: id,
    before: { name: before.name, role: before.role },
  });

  revalidatePeople();
  redirect("/nssadmin/people?deleted=1");
}
