"use server";

import { revalidatePath } from "next/cache";

import { can, requireActor } from "@/lib/auth/guard";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

const STATUSES = ["NEW", "REVIEWED", "ACCEPTED", "REJECTED"] as const;
type Submission = (typeof STATUSES)[number];

/**
 * Moves a volunteer application or a feedback message through its workflow.
 *
 * Gated at PROGRAMME_OFFICER because both tables hold personal data — names,
 * roll numbers, phone numbers — that an Editor has no business reading, let
 * alone acting on.
 */
export async function updateSubmissionAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.viewInbox);

  const id = String(formData.get("id") ?? "");
  const kind = String(formData.get("kind") ?? "");
  const status = String(formData.get("status") ?? "") as Submission;
  const notes = String(formData.get("notes") ?? "").trim();

  if (!id || !STATUSES.includes(status)) return { error: "Check the form and try again." };
  if (kind !== "application" && kind !== "feedback") return { error: "Unknown item." };

  const db = requireDb();

  if (kind === "application") {
    const before = await db.volunteerApplication.findUnique({ where: { id } });
    if (!before) return { error: "That application no longer exists." };

    await db.volunteerApplication.update({
      where: { id },
      data: { status, notes: notes || null },
    });
    await writeAudit({
      userId: actor.id,
      action: "update",
      entity: "VolunteerApplication",
      entityId: id,
      before: { status: before.status },
      after: { status },
    });
  } else {
    const before = await db.feedbackMessage.findUnique({ where: { id } });
    if (!before) return { error: "That message no longer exists." };

    await db.feedbackMessage.update({ where: { id }, data: { status } });
    await writeAudit({
      userId: actor.id,
      action: "update",
      entity: "FeedbackMessage",
      entityId: id,
      before: { status: before.status },
      after: { status },
    });
  }

  revalidatePath("/nssadmin/inbox");
  revalidatePath("/nssadmin");
  return { notice: "Saved." };
}
