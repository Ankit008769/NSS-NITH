"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { can, requireActor } from "@/lib/auth/guard";
import { hashPassword, passwordProblem } from "@/lib/auth/password";
import { destroyAllSessionsFor } from "@/lib/auth/session";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

/**
 * User administration. SUPER_ADMIN only.
 *
 * There is no self-registration and no email invitation flow: accounts are made
 * by the NSS office for named staff, which is what the accountability rules in
 * doc 04 §3 actually require. A new account gets a temporary password handed
 * over in person, and is forced through TOTP enrolment on first sign-in.
 */

const ROLES = ["CONTRIBUTOR", "EDITOR", "PROGRAMME_OFFICER", "SUPER_ADMIN"] as const;

const createSchema = z.object({
  email: z.email("That email address is not valid."),
  name: z.string().trim().min(2, "Enter the person's name.").max(120),
  role: z.enum(ROLES),
  password: z.string(),
});

export async function createUserAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.manageUsers);

  const parsed = createSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    name: formData.get("name"),
    role: formData.get("role"),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const d = parsed.data;

  const problem = passwordProblem(d.password);
  if (problem) return { error: problem };

  const db = requireDb();
  if (await db.user.findUnique({ where: { email: d.email } })) {
    return { error: "An account with that email address already exists." };
  }

  const created = await db.user.create({
    data: {
      email: d.email,
      name: d.name,
      role: d.role,
      passwordHash: await hashPassword(d.password),
      isActive: true,
      // Always false: first sign-in forces enrolment, so the authenticator seed
      // is generated on the machine that will hold it and never passes through
      // an administrator's hands.
      totpEnabled: false,
    },
    select: { id: true, email: true, role: true },
  });

  await writeAudit({
    userId: actor.id,
    action: "create",
    entity: "User",
    entityId: created.id,
    after: { email: created.email, role: created.role },
  });

  redirect(`/nssadmin/users?created=${encodeURIComponent(created.email)}`);
}

export async function updateUserAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.manageUsers);
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "");
  const isActive = formData.get("isActive") === "on";

  if (!id || !ROLES.includes(role as (typeof ROLES)[number])) {
    return { error: "Check the form and try again." };
  }

  const db = requireDb();
  const before = await db.user.findUnique({ where: { id } });
  if (!before) return { error: "That account no longer exists." };

  // Guard against an administrator locking themselves out, and against the last
  // super administrator being demoted — either would leave nobody able to manage
  // accounts, which needs database access to undo.
  if (before.id === actor.id && (!isActive || role !== "SUPER_ADMIN")) {
    return {
      error:
        "You cannot remove your own administrator access. Ask another super administrator to do it.",
    };
  }
  if (before.role === "SUPER_ADMIN" && (role !== "SUPER_ADMIN" || !isActive)) {
    const remaining = await db.user.count({
      where: { role: "SUPER_ADMIN", isActive: true, id: { not: id } },
    });
    if (remaining === 0) {
      return {
        error:
          "This is the only active super administrator. Promote someone else before changing this account.",
      };
    }
  }

  await db.user.update({
    where: { id },
    data: { role: role as (typeof ROLES)[number], isActive },
  });

  // Deactivating must take effect now, not whenever the session happens to expire.
  if (!isActive) await destroyAllSessionsFor(id);

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "User",
    entityId: id,
    before: { role: before.role, isActive: before.isActive },
    after: { role, isActive },
  });

  revalidatePath("/nssadmin/users");
  return { notice: "Saved." };
}

/**
 * Clears the authenticator so the user re-enrols on next sign-in. For a lost or
 * replaced phone when the recovery codes are gone too.
 */
export async function resetTotpAction(formData: FormData): Promise<void> {
  const actor = await requireActor(can.manageUsers);
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const db = requireDb();
  const before = await db.user.findUnique({ where: { id } });
  if (!before) return;

  await db.$transaction([
    db.user.update({
      where: { id },
      data: { totpEnabled: false, totpSecret: null, totpLastStep: null },
    }),
    db.recoveryCode.deleteMany({ where: { userId: id } }),
    db.session.deleteMany({ where: { userId: id } }),
  ]);

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "User",
    entityId: id,
    before: { totpEnabled: true },
    after: { totpEnabled: false, reason: "administrator reset the authenticator" },
  });

  revalidatePath("/nssadmin/users");
}

export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const actor = await requireActor(can.manageUsers);
  const id = String(formData.get("id") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!id) return { error: "Missing reference." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };

  const db = requireDb();
  const before = await db.user.findUnique({ where: { id } });
  if (!before) return { error: "That account no longer exists." };

  await db.user.update({
    where: { id },
    data: { passwordHash: await hashPassword(password) },
  });
  // A password change signs out everywhere — that is the point of changing it.
  await destroyAllSessionsFor(id);

  await writeAudit({
    userId: actor.id,
    action: "update",
    entity: "User",
    entityId: id,
    after: { passwordReset: true, email: before.email },
  });

  return { notice: `Password reset. ${before.name} has been signed out everywhere.` };
}
