"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { can, requireActor } from "@/lib/auth/guard";
import { slugify, uniqueSlug } from "@/lib/slug";
import { writeAudit } from "@/server/admin/audit";
import { revalidateNotice } from "@/server/admin/revalidate";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

/**
 * Notice CRUD.
 *
 * Every action re-checks authorisation server-side. A Server Action is a public
 * POST endpoint; the fact that the form is only rendered for signed-in editors
 * proves nothing about who is calling it.
 */

const CATEGORIES = [
  "GENERAL",
  "RECRUITMENT",
  "CAMP",
  "EVENT",
  "RESULT",
  "CIRCULAR",
  "URGENT",
] as const;

const noticeSchema = z.object({
  title: z.string().trim().min(3, "Give the notice a title.").max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, "The web address may use lowercase letters, numbers and hyphens only.")
    .max(80)
    .optional(),
  summary: z.string().trim().min(1, "Write a one-line summary.").max(500),
  body: z.string().max(20_000),
  category: z.enum(CATEGORIES),
  session: z.string().trim().max(20).optional(),
  isPinned: z.coerce.boolean(),
  publishAt: z.string().trim().optional(),
  expireAt: z.string().trim().optional(),
});

/** Blank-line-separated text becomes the paragraph array the public site renders. */
function toParagraphs(body: string): string[] {
  return body
    .split(/\n{2,}/)
    .map((p) => p.trim().replace(/\s*\n\s*/g, " "))
    .filter(Boolean);
}

function parseDate(value: string | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function readForm(formData: FormData) {
  return noticeSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") ?? undefined,
    summary: formData.get("summary"),
    body: formData.get("body") ?? "",
    category: formData.get("category"),
    session: formData.get("session") ?? undefined,
    isPinned: formData.get("isPinned") === "on",
    publishAt: formData.get("publishAt") ?? undefined,
    expireAt: formData.get("expireAt") ?? undefined,
  });
}

export async function createNoticeAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor();
  const parsed = readForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const data = parsed.data;

  const db = requireDb();
  const taken = new Set(
    (await db.notice.findMany({ select: { slug: true } })).map((n) => n.slug),
  );
  const slug = uniqueSlug(slugify(data.slug || data.title), taken);

  const created = await db.notice.create({
    data: {
      slug,
      title: data.title,
      summary: data.summary,
      body: toParagraphs(data.body),
      category: data.category,
      isPinned: data.isPinned,
      session: data.session || null,
      publishAt: parseDate(data.publishAt),
      expireAt: parseDate(data.expireAt),
      // New notices always start as drafts — publishing is a separate, audited act.
      status: "DRAFT",
      createdById: actor.id,
    },
  });

  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: "Notice",
    entityId: created.id,
    after: { slug, title: data.title, status: "DRAFT" },
  });

  redirect(`/nssadmin/notices/${created.id}?created=1`);
}

export async function updateNoticeAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing notice reference." };

  const parsed = readForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const data = parsed.data;

  const db = requireDb();
  const before = await db.notice.findUnique({ where: { id } });
  if (!before) return { error: "That notice no longer exists." };

  // A contributor may only edit their own drafts.
  if (!can.editOthers(actor) && before.createdById !== actor.id) {
    return { error: "You can only edit notices you created." };
  }

  // The slug is part of a published URL that may already be in circulation, so
  // it is only editable while the notice is still a draft.
  const slug =
    before.status === "DRAFT" && data.slug
      ? uniqueSlug(
          slugify(data.slug),
          new Set(
            (
              await db.notice.findMany({
                where: { id: { not: id } },
                select: { slug: true },
              })
            ).map((n) => n.slug),
          ),
        )
      : before.slug;

  const updated = await db.notice.update({
    where: { id },
    data: {
      slug,
      title: data.title,
      summary: data.summary,
      body: toParagraphs(data.body),
      category: data.category,
      isPinned: data.isPinned,
      session: data.session || null,
      publishAt: parseDate(data.publishAt),
      expireAt: parseDate(data.expireAt),
    },
  });

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "Notice",
    entityId: id,
    before: { title: before.title, summary: before.summary, category: before.category },
    after: { title: updated.title, summary: updated.summary, category: updated.category },
  });

  if (before.status === "PUBLISHED") revalidateNotice(updated.slug);
  return { notice: "Saved." };
}

const TRANSITIONS = {
  publish: { to: "PUBLISHED", audit: "publish" },
  unpublish: { to: "DRAFT", audit: "unpublish" },
  archive: { to: "ARCHIVED", audit: "archive" },
} as const;

export async function transitionNoticeAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.publish);
  const id = String(formData.get("id") ?? "");
  const key = String(formData.get("transition") ?? "") as keyof typeof TRANSITIONS;
  const move = TRANSITIONS[key];
  if (!id || !move) return;

  const db = requireDb();
  const before = await db.notice.findUnique({ where: { id } });
  if (!before) return;

  const updated = await db.notice.update({
    where: { id },
    data: {
      status: move.to,
      // Publishing without an explicit date means "now", not "never".
      publishAt:
        move.to === "PUBLISHED" && !before.publishAt ? new Date() : before.publishAt,
    },
  });

  await writeAudit({
    userId: actor.id,
    action: move.audit,
    entity: "Notice",
    entityId: id,
    before: { status: before.status },
    after: { status: updated.status },
  });

  revalidateNotice(updated.slug);
}

export async function deleteNoticeAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.publish);
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = requireDb();
  const before = await db.notice.findUnique({ where: { id } });
  if (!before) return;

  await db.notice.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: "Notice",
    entityId: id,
    before: { slug: before.slug, title: before.title, status: before.status },
  });

  revalidateNotice(before.slug);
  redirect("/nssadmin/notices?deleted=1");
}
