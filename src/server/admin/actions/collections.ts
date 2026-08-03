"use server";

import { redirect } from "next/navigation";

import { atLeast, requireActor } from "@/lib/auth/guard";
import { writeAudit } from "@/server/admin/audit";
import { findCollection } from "@/server/admin/collections/registry";
import type { CollectionDef, FieldDef } from "@/server/admin/collections/types";

import type { ActionState } from "./types";

/**
 * Generic create/update/delete for the declarative collections.
 *
 * The collection key arrives in the form body, so it is validated against the
 * registry before anything else — an unknown key is rejected rather than used to
 * reach a model the caller was not offered.
 */

async function resolve(formData: FormData): Promise<CollectionDef> {
  const key = String(formData.get("__collection") ?? "");
  const collection = findCollection(key);
  if (!collection) throw new Error("Unknown collection.");

  const actor = await requireActor();
  if (!atLeast(actor, collection.minRole)) {
    throw new Error("You do not have permission to edit this.");
  }
  return collection;
}

/** Pulls exactly the declared fields out of the body — nothing else is read. */
function readValues(fields: FieldDef[], formData: FormData) {
  const values: Record<string, unknown> = {};
  for (const field of fields) {
    values[field.name] =
      field.kind === "checkbox"
        ? formData.get(field.name) === "on"
        : (formData.get(field.name) ?? "");
  }
  return values;
}

function firstProblem(fields: FieldDef[], values: Record<string, unknown>): string | null {
  for (const field of fields) {
    if (!field.required) continue;
    const value = values[field.name];
    if (typeof value === "string" ? !value.trim() : value === undefined) {
      return `${field.label} is required.`;
    }
  }
  return null;
}

export async function saveCollectionItemAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let collection: CollectionDef;
  try {
    collection = await resolve(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Not permitted." };
  }

  const actor = await requireActor();
  const id = String(formData.get("id") ?? "");
  const values = readValues(collection.fields, formData);

  const problem = firstProblem(collection.fields, values);
  if (problem) return { error: problem };

  if (id) {
    const before = await collection.adapter.get(id);
    if (!before) return { error: "That item no longer exists." };

    await collection.adapter.update(id, values);
    await writeAudit({
      userId: actor.id,
      action: "update",
      entity: collection.entity,
      entityId: id,
      before,
      after: values,
    });
    collection.revalidate();
    return { notice: "Saved." };
  }

  const created = await collection.adapter.create(values);
  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: collection.entity,
    entityId: created.id,
    after: values,
  });
  collection.revalidate();

  redirect(`/nssadmin/site/${collection.key}/${created.id}?created=1`);
}

export async function deleteCollectionItemAction(formData: FormData): Promise<void> {
  const collection = await resolve(formData);
  const actor = await requireActor();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const before = await collection.adapter.get(id);
  if (!before) return;

  await collection.adapter.remove(id);
  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: collection.entity,
    entityId: id,
    before,
  });
  collection.revalidate();

  redirect(`/nssadmin/site/${collection.key}?deleted=1`);
}
