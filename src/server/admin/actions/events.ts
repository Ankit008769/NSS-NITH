"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { can, requireActor } from "@/lib/auth/guard";
import { slugify, uniqueSlug } from "@/lib/slug";
import { writeAudit } from "@/server/admin/audit";
import { revalidateEvent } from "@/server/admin/revalidate";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

const eventSchema = z.object({
  title: z.string().trim().min(3, "Give the event a title.").max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, "The web address may use lowercase letters, numbers and hyphens only.")
    .max(80)
    .optional(),
  summary: z.string().trim().min(1, "Write a one-line summary.").max(500),
  body: z.string().max(20_000),
  wingId: z.string().trim().optional(),
  venue: z.string().trim().min(1, "Where is it happening?").max(200),
  startAt: z.string().trim().min(1, "The event needs a start date and time."),
  endAt: z.string().trim().optional(),
  isAllDay: z.coerce.boolean(),
  registrationUrl: z.union([z.url("That link is not a valid URL."), z.literal("")]).optional(),
  registrationDeadline: z.string().trim().optional(),
  volunteersCount: z.string().trim().optional(),
  beneficiaries: z.string().trim().optional(),
  coverAlt: z.string().trim().max(300).optional(),
});

const toDate = (v: string | undefined): Date | null => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

const toInt = (v: string | undefined): number | null => {
  if (!v || !v.trim()) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
};

const toParagraphs = (body: string): string[] =>
  body
    .split(/\n{2,}/)
    .map((p) => p.trim().replace(/\s*\n\s*/g, " "))
    .filter(Boolean);

function readForm(formData: FormData) {
  return eventSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") ?? undefined,
    summary: formData.get("summary"),
    body: formData.get("body") ?? "",
    wingId: formData.get("wingId") ?? undefined,
    venue: formData.get("venue"),
    startAt: formData.get("startAt"),
    endAt: formData.get("endAt") ?? undefined,
    isAllDay: formData.get("isAllDay") === "on",
    registrationUrl: formData.get("registrationUrl") ?? undefined,
    registrationDeadline: formData.get("registrationDeadline") ?? undefined,
    volunteersCount: formData.get("volunteersCount") ?? undefined,
    beneficiaries: formData.get("beneficiaries") ?? undefined,
    coverAlt: formData.get("coverAlt") ?? undefined,
  });
}

/** Cover images are slots with mandatory alt text; the file arrives later. */
async function upsertCoverSlot(
  db: ReturnType<typeof requireDb>,
  existingId: string | null,
  alt: string,
): Promise<string> {
  if (existingId) {
    await db.media.update({ where: { id: existingId }, data: { alt } });
    return existingId;
  }
  const created = await db.media.create({ data: { alt, label: "Event cover" } });
  return created.id;
}

export async function createEventAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor();
  const parsed = readForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;
  const startAt = toDate(d.startAt);
  if (!startAt) return { error: "The start date is not valid." };

  const db = requireDb();
  const taken = new Set(
    (await db.event.findMany({ select: { slug: true } })).map((e) => e.slug),
  );
  const slug = uniqueSlug(slugify(d.slug || d.title), taken);

  const created = await db.event.create({
    data: {
      slug,
      title: d.title,
      summary: d.summary,
      body: toParagraphs(d.body),
      wingId: d.wingId || null,
      venue: d.venue,
      startAt,
      endAt: toDate(d.endAt),
      isAllDay: d.isAllDay,
      registrationUrl: d.registrationUrl || null,
      registrationDeadline: toDate(d.registrationDeadline),
      volunteersCount: toInt(d.volunteersCount),
      beneficiaries: toInt(d.beneficiaries),
      coverMediaId: await upsertCoverSlot(
        db,
        null,
        d.coverAlt || `Photograph from ${d.title}`,
      ),
      status: "DRAFT",
    },
  });

  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: "Event",
    entityId: created.id,
    after: { slug, title: d.title },
  });

  redirect(`/nssadmin/events/${created.id}?created=1`);
}

export async function updateEventAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing reference." };

  const parsed = readForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;
  const startAt = toDate(d.startAt);
  if (!startAt) return { error: "The start date is not valid." };

  const db = requireDb();
  const before = await db.event.findUnique({
    where: { id },
    include: { wing: { select: { slug: true } } },
  });
  if (!before) return { error: "That event no longer exists." };

  const slug =
    before.status === "DRAFT" && d.slug
      ? uniqueSlug(
          slugify(d.slug),
          new Set(
            (
              await db.event.findMany({
                where: { id: { not: id } },
                select: { slug: true },
              })
            ).map((e) => e.slug),
          ),
        )
      : before.slug;

  const updated = await db.event.update({
    where: { id },
    data: {
      slug,
      title: d.title,
      summary: d.summary,
      body: toParagraphs(d.body),
      wingId: d.wingId || null,
      venue: d.venue,
      startAt,
      endAt: toDate(d.endAt),
      isAllDay: d.isAllDay,
      registrationUrl: d.registrationUrl || null,
      registrationDeadline: toDate(d.registrationDeadline),
      volunteersCount: toInt(d.volunteersCount),
      beneficiaries: toInt(d.beneficiaries),
      coverMediaId: await upsertCoverSlot(
        db,
        before.coverMediaId,
        d.coverAlt || `Photograph from ${d.title}`,
      ),
    },
    include: { wing: { select: { slug: true } } },
  });

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "Event",
    entityId: id,
    before: { title: before.title, venue: before.venue },
    after: { title: updated.title, venue: updated.venue },
  });

  if (before.status === "PUBLISHED") {
    revalidateEvent(updated.slug, updated.wing?.slug);
    if (before.wing?.slug && before.wing.slug !== updated.wing?.slug) {
      revalidateEvent(undefined, before.wing.slug);
    }
  }
  return { notice: "Saved." };
}

const TRANSITIONS = {
  publish: { to: "PUBLISHED", audit: "publish" },
  unpublish: { to: "DRAFT", audit: "unpublish" },
  archive: { to: "ARCHIVED", audit: "archive" },
} as const;

export async function transitionEventAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.publish);
  const id = String(formData.get("id") ?? "");
  const key = String(formData.get("transition") ?? "") as keyof typeof TRANSITIONS;
  const move = TRANSITIONS[key];
  if (!id || !move) return;

  const db = requireDb();
  const before = await db.event.findUnique({
    where: { id },
    include: { wing: { select: { slug: true } } },
  });
  if (!before) return;

  await db.event.update({ where: { id }, data: { status: move.to } });
  await writeAudit({
    userId: actor.id,
    action: move.audit,
    entity: "Event",
    entityId: id,
    before: { status: before.status },
    after: { status: move.to },
  });

  revalidateEvent(before.slug, before.wing?.slug);
}

export async function deleteEventAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.publish);
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = requireDb();
  const before = await db.event.findUnique({
    where: { id },
    include: { wing: { select: { slug: true } } },
  });
  if (!before) return;

  await db.event.delete({ where: { id } });
  await writeAudit({
    userId: actor.id,
    action: "delete",
    entity: "Event",
    entityId: id,
    before: { slug: before.slug, title: before.title },
  });

  revalidateEvent(before.slug, before.wing?.slug);
  redirect("/nssadmin/events?deleted=1");
}
