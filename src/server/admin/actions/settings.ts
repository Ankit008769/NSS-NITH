"use server";

import { revalidatePath } from "next/cache";

import { can, requireActor } from "@/lib/auth/guard";
import { writeAudit } from "@/server/admin/audit";
import {
  SETTING_GROUPS,
  type SettingKey,
} from "@/server/admin/settings-schema";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

/**
 * Saves one settings group.
 *
 * The group key is validated against the declared schemas, so a caller cannot
 * write an arbitrary key into the settings store.
 */
export async function saveSettingAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.manageSettings);

  const key = String(formData.get("__key") ?? "") as SettingKey;
  const group = SETTING_GROUPS[key];
  if (!group) return { error: "Unknown setting." };

  // Read only the declared fields, and read them by their declared kind — an
  // unticked checkbox is simply absent from the body, so its type has to come
  // from the declaration rather than be guessed from what arrived.
  const raw: Record<string, unknown> = {};
  for (const field of group.fields) {
    raw[field.name] =
      field.kind === "checkbox"
        ? formData.get(field.name) === "on"
        : (formData.get(field.name) ?? "");
  }

  const parsed = group.schema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }

  const db = requireDb();
  const before = await db.siteSetting.findUnique({ where: { key } });

  await db.siteSetting.upsert({
    where: { key },
    create: { key, value: parsed.data },
    update: { value: parsed.data },
  });

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "SiteSetting",
    entityId: key,
    before: before?.value,
    after: parsed.data,
  });

  // Settings appear in the shared chrome, so the whole layout is refreshed.
  revalidatePath("/", "layout");
  return { notice: "Saved." };
}
