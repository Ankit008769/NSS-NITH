"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { can, requireActor } from "@/lib/auth/guard";
import { slugify, uniqueSlug } from "@/lib/slug";
import { pageBlocksSchema } from "@/server/admin/page-blocks";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

const metaSchema = z.object({
  title: z.string().trim().min(2, "Give the page a title.").max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9/-]*$/, "The address may use lowercase letters, numbers, hyphens and slashes.")
    .max(120)
    .optional(),
  seoTitle: z.string().trim().max(200).optional(),
  seoDescription: z.string().trim().max(400).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});

export async function savePageAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.publish);

  const parsed = metaSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") ?? undefined,
    seoTitle: formData.get("seoTitle") ?? undefined,
    seoDescription: formData.get("seoDescription") ?? undefined,
    status: formData.get("status") ?? "DRAFT",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;

  // Blocks arrive as JSON from the editor. Re-validated here rather than trusted:
  // the editor is a convenience, this is the boundary.
  let blocks;
  try {
    blocks = pageBlocksSchema.parse(JSON.parse(String(formData.get("blocks") ?? "[]")));
  } catch {
    return {
      error:
        "Some content on this page is incomplete — check that no heading, paragraph or list item has been left empty.",
    };
  }

  const id = String(formData.get("id") ?? "");
  const db = requireDb();

  if (id) {
    const before = await db.page.findUnique({ where: { id } });
    if (!before) return { error: "That page no longer exists." };

    // A statutory page's address is referenced from the footer and from
    // government compliance checklists — it is not an editor's to change.
    const slug =
      !before.isSystem && before.status === "DRAFT" && d.slug
        ? uniqueSlug(
            slugify(d.slug),
            new Set(
              (await db.page.findMany({ where: { id: { not: id } }, select: { slug: true } })).map(
                (p) => p.slug,
              ),
            ),
          )
        : before.slug;

    await db.page.update({
      where: { id },
      data: {
        slug,
        title: d.title,
        blocks,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
        // A system page cannot be taken off the site: /website-policies and the
        // accessibility statement are required to exist (doc 04 §2).
        status: before.isSystem ? "PUBLISHED" : d.status,
      },
    });

    await writeAudit({
      userId: actor.id,
      action: "update",
      entity: "Page",
      entityId: id,
      before: { title: before.title, status: before.status },
      after: { title: d.title, blocks: blocks.length },
    });

    revalidatePath(`/${slug}`);
    revalidatePath("/sitemap");
    return {
      notice: before.isSystem
        ? "Saved. This is a required page, so it stays published."
        : "Saved.",
    };
  }

  const taken = new Set((await db.page.findMany({ select: { slug: true } })).map((p) => p.slug));
  const created = await db.page.create({
    data: {
      slug: uniqueSlug(slugify(d.slug || d.title), taken),
      title: d.title,
      blocks,
      seoTitle: d.seoTitle || null,
      seoDescription: d.seoDescription || null,
      status: "DRAFT",
      isSystem: false,
    },
    select: { id: true },
  });

  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: "Page",
    entityId: created.id,
    after: { title: d.title },
  });

  redirect(`/nssadmin/pages/${created.id}?created=1`);
}

export async function deletePageAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.manageSettings);
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = requireDb();
  const before = await db.page.findUnique({ where: { id } });
  if (!before) return;

  // Refused outright, not warned about. The statutory pages must exist.
  if (before.isSystem) return;

  await db.page.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: "Page",
    entityId: id,
    before: { slug: before.slug, title: before.title },
  });

  revalidatePath("/sitemap");
  redirect("/nssadmin/pages?deleted=1");
}
