import "server-only";

import { cookies, headers } from "next/headers";
import { cache } from "react";

import type { Role } from "@/generated/prisma/enums";
import { requireDb } from "@/server/db";

import { hashToken, randomToken, signPayload, verifyPayload } from "./secrets";

/**
 * Session handling.
 *
 * Deviation from docs/00-PLAN.md, which named Auth.js v5: the credentials
 * provider is a single-step exchange and does not model "password, then a
 * separate TOTP challenge, then a session", which is the flow doc 03 §4
 * mandates. Rather than fight the adapter, sessions are issued directly against
 * the Session/RecoveryCode models that were already designed for it. The risky
 * parts of auth — OAuth redirects, token exchange — are not involved here; this
 * is cookie sessions over Argon2id and TOTP, using standard primitives.
 *
 * The cookie carries a 256-bit random token. Only its SHA-256 is stored, so a
 * database leak yields no usable sessions.
 */

const COOKIE = "nss_admin_session";
/** Rolling: any request refreshes it. */
const IDLE_MS = 8 * 60 * 60 * 1000;
/** Hard ceiling regardless of activity. */
const ABSOLUTE_MS = 24 * 60 * 60 * 1000;

/** Short-lived cookie that survives only the gap between password and TOTP. */
const PENDING_COOKIE = "nss_admin_pending";
const PENDING_MS = 5 * 60 * 1000;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

function cookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    // Lax rather than Strict: Strict would break arriving at /nssadmin from an
    // external link while signed in, and Next already checks Origin against Host
    // on every Server Action, which is where the CSRF risk actually sits.
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(maxAgeMs / 1000),
  };
}

async function requestMeta() {
  const h = await headers();
  return {
    // x-forwarded-for is client-controllable unless a trusted proxy overwrites it.
    // Used only for throttling and the audit trail, never for authorisation.
    ip: (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown",
    userAgent: h.get("user-agent")?.slice(0, 400) ?? null,
  };
}

// ---------------------------------------------------------------------------
// Full sessions
// ---------------------------------------------------------------------------

export async function createSession(userId: string): Promise<void> {
  const db = requireDb();
  const token = randomToken(32);
  const now = Date.now();
  const { ip, userAgent } = await requestMeta();

  await db.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expires: new Date(now + ABSOLUTE_MS),
      idleExpires: new Date(now + IDLE_MS),
      ip,
      userAgent,
    },
  });

  (await cookies()).set(COOKIE, token, cookieOptions(ABSOLUTE_MS));
}

/**
 * Resolves the signed-in user, or null. Memoised per request: a page, its
 * layout and any action it calls all ask, and one lookup is enough.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const db = requireDb();
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
        select: { id: true, email: true, name: true, role: true, isActive: true },
      },
    },
  });

  if (!session) return null;

  const now = new Date();
  if (session.expires <= now || session.idleExpires <= now) {
    await db.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  // A deactivated account loses access immediately, without waiting for expiry.
  if (!session.user.isActive) {
    await db.session.deleteMany({ where: { userId: session.userId } });
    return null;
  }

  // Slide the idle window, but never past the absolute expiry. Written at most
  // once a minute so ordinary browsing is not a write per request.
  const nextIdle = new Date(Math.min(now.getTime() + IDLE_MS, session.expires.getTime()));
  if (nextIdle.getTime() - session.idleExpires.getTime() > 60_000) {
    await db.session
      .update({ where: { id: session.id }, data: { idleExpires: nextIdle } })
      .catch(() => {});
  }

  const { id, email, name, role } = session.user;
  return { id, email, name, role };
});

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await requireDb()
      .session.deleteMany({ where: { tokenHash: hashToken(token) } })
      .catch(() => {});
  }
  jar.delete(COOKIE);
}

/** Used when a password changes or an account is deactivated. */
export async function destroyAllSessionsFor(userId: string): Promise<void> {
  await requireDb().session.deleteMany({ where: { userId } });
}

// ---------------------------------------------------------------------------
// Pending (password accepted, TOTP outstanding)
// ---------------------------------------------------------------------------

/**
 * The half-authenticated state between "password accepted" and "TOTP accepted".
 *
 * It carries the user id and an expiry, HMAC'd with a key derived from
 * AUTH_SECRET. The MAC has to be *keyed*: a bare digest of the user id is
 * something anyone can compute, which would let a caller mint their own
 * "password already checked" cookie and skip straight to the TOTP step.
 *
 * It still grants nothing on its own — the TOTP step re-reads the user from the
 * database and re-checks that the account is active.
 */
export async function setPendingUser(userId: string): Promise<void> {
  const payload = `${userId}.${Date.now() + PENDING_MS}`;
  const value = `${payload}.${signPayload(payload)}`;
  (await cookies()).set(PENDING_COOKIE, value, cookieOptions(PENDING_MS));
}

export async function getPendingUserId(): Promise<string | null> {
  const raw = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!raw) return null;

  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [userId, expiresAt, mac] = parts as [string, string, string];

  if (!verifyPayload(`${userId}.${expiresAt}`, mac)) return null;
  // Belt and braces: the cookie's own maxAge should already have expired it, but
  // a client controls its cookie jar and the server should not take its word.
  if (!Number.isFinite(Number(expiresAt)) || Number(expiresAt) < Date.now()) {
    return null;
  }
  return userId;
}

export async function clearPendingUser(): Promise<void> {
  (await cookies()).delete(PENDING_COOKIE);
}

// ---------------------------------------------------------------------------
// "Enrolment just finished" flag
// ---------------------------------------------------------------------------

/**
 * Marks the brief window between committing a TOTP secret and the user
 * acknowledging their recovery codes.
 *
 * Without it the setup page's own guards fight the flow: the moment enrolment
 * succeeds, `totpEnabled` is true, so a re-render of the page redirects to the
 * verify step and the codes — which exist only in that one render and can never
 * be shown again — are thrown away. A Server Action re-runs the page it was
 * called from, so any guard there has to tolerate the state the action just
 * created.
 *
 * The flag carries no authority: it only suppresses a redirect.
 */
const ENROLLED_COOKIE = "nss_admin_enrolled";
const ENROLLED_MS = 15 * 60 * 1000;

export async function setEnrolmentFlag(userId: string): Promise<void> {
  const payload = `${userId}.${Date.now() + ENROLLED_MS}`;
  (await cookies()).set(
    ENROLLED_COOKIE,
    `${payload}.${signPayload(payload)}`,
    cookieOptions(ENROLLED_MS),
  );
}

export async function hasEnrolmentFlag(userId: string): Promise<boolean> {
  const raw = (await cookies()).get(ENROLLED_COOKIE)?.value;
  if (!raw) return false;
  const parts = raw.split(".");
  if (parts.length !== 3) return false;
  const [id, expiresAt, mac] = parts as [string, string, string];
  if (id !== userId) return false;
  if (!verifyPayload(`${id}.${expiresAt}`, mac)) return false;
  return Number(expiresAt) > Date.now();
}

export async function clearEnrolmentFlag(): Promise<void> {
  (await cookies()).delete(ENROLLED_COOKIE);
}

export { requestMeta };
