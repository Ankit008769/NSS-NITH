import "server-only";

import { redirect } from "next/navigation";

import type { Role } from "@/generated/prisma/enums";

import { getSessionUser, type SessionUser } from "./session";

/**
 * Authorisation. Used by admin pages *and* by every server action.
 *
 * The Next.js docs are explicit that render-time gating is not a security
 * boundary: a Server Action is a POST endpoint that anyone can hit directly,
 * whether or not the UI that calls it was ever rendered. So `requireUser()` is
 * called inside each action, not merely in the page that shows the form.
 */

/** Capability model from docs/03-CONTENT-MODEL-AND-ADMIN.md §"Roles". */
const RANK: Record<Role, number> = {
  CONTRIBUTOR: 1,
  EDITOR: 2,
  PROGRAMME_OFFICER: 3,
  SUPER_ADMIN: 4,
};

export function atLeast(user: SessionUser, role: Role): boolean {
  return RANK[user.role] >= RANK[role];
}

export const can = {
  /** Move content into or out of public view. */
  publish: (u: SessionUser) => atLeast(u, "EDITOR"),
  /** Edit content someone else created. */
  editOthers: (u: SessionUser) => atLeast(u, "EDITOR"),
  /** Destroy media or documents. */
  deleteMedia: (u: SessionUser) => atLeast(u, "PROGRAMME_OFFICER"),
  /** Read volunteer applications and feedback — these contain personal data. */
  viewInbox: (u: SessionUser) => atLeast(u, "PROGRAMME_OFFICER"),
  viewAudit: (u: SessionUser) => atLeast(u, "PROGRAMME_OFFICER"),
  manageUsers: (u: SessionUser) => atLeast(u, "SUPER_ADMIN"),
  manageSettings: (u: SessionUser) => atLeast(u, "SUPER_ADMIN"),
};

/** Redirects to the login page when signed out. For use in pages and layouts. */
export async function requireUser(minimum?: Role): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/nssadmin/login");
  if (minimum && !atLeast(user, minimum)) redirect("/nssadmin?denied=1");
  return user;
}

/**
 * Thrown rather than redirected — actions return errors to the caller, and a
 * redirect inside an action would be an odd way to say "you may not do that".
 */
export class NotAuthorised extends Error {
  constructor(message = "You do not have permission to do that.") {
    super(message);
    this.name = "NotAuthorised";
  }
}

/** Guard for server actions. Every mutating action starts with this. */
export async function requireActor(
  check?: (user: SessionUser) => boolean,
): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new NotAuthorised("Your session has expired. Sign in again.");
  if (check && !check(user)) throw new NotAuthorised();
  return user;
}
