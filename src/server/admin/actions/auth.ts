"use server";

import { redirect } from "next/navigation";

import { dummyHash, verifyPassword } from "@/lib/auth/password";
import {
  checkLoginThrottle,
  clearLoginFailures,
  pruneOldLoginAttempts,
  recordLoginAttempt,
} from "@/lib/auth/rate-limit";
import { decryptSecret, encryptSecret, hashToken } from "@/lib/auth/secrets";
import {
  clearEnrolmentFlag,
  clearPendingUser,
  createSession,
  destroySession,
  getPendingUserId,
  getSessionUser,
  requestMeta,
  setEnrolmentFlag,
  setPendingUser,
} from "@/lib/auth/session";
import {
  checkTotp,
  createRecoveryCodes,
  normaliseRecoveryCode,
} from "@/lib/auth/totp";
import { writeAudit } from "@/server/admin/audit";
import { requireDb } from "@/server/db";

import type { ActionState } from "./types";

/**
 * Authentication actions.
 *
 * Every one of these is a public POST endpoint (see the Next.js Server Actions
 * security notes: "render-time gating is not a security boundary"), so each
 * re-derives its state from cookies and the database rather than trusting
 * anything the caller sends.
 */

/**
 * Step 1 — password.
 *
 * Returns the same message whether the email is unknown, the password is wrong,
 * or the account is deactivated. Distinguishing them would turn the login form
 * into an account-enumeration oracle.
 */
export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const { ip } = await requestMeta();

  if (!email || !password) {
    return { error: "Enter your email address and password." };
  }

  const throttle = await checkLoginThrottle(email, ip);
  if (!throttle.allowed) {
    await writeAudit({ action: "login.throttled", entity: "User", after: { email } });
    const minutes = Math.ceil(throttle.retryAfterSeconds / 60);
    return {
      error: `Too many failed sign-in attempts. Try again in ${minutes} minute${
        minutes === 1 ? "" : "s"
      }.`,
    };
  }

  const db = requireDb();
  const user = await db.user.findUnique({ where: { email } });
  // Always run a real Argon2 verification, even with no matching user, so the
  // response time does not reveal whether the account exists.
  const passwordOk = await verifyPassword(
    user?.passwordHash ?? (await dummyHash()),
    password,
  );

  if (!user || !user.isActive || !passwordOk) {
    await recordLoginAttempt(email, ip, false);
    await writeAudit({
      action: "login.failed",
      entity: "User",
      entityId: user?.id ?? null,
      after: {
        email,
        reason: !user ? "no-such-user" : !user.isActive ? "inactive" : "bad-password",
      },
    });
    return { error: "Incorrect email address or password." };
  }

  await setPendingUser(user.id);
  void pruneOldLoginAttempts();

  // A password alone never yields a session; only the second factor does.
  redirect(user.totpEnabled ? "/nssadmin/login/verify" : "/nssadmin/login/setup");
}

/** Step 2 — TOTP, for an account that has already enrolled. */
export async function verifyTotpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const pendingId = await getPendingUserId();
  if (!pendingId) return { error: "That took too long. Please sign in again." };

  const { ip } = await requestMeta();
  const db = requireDb();
  const user = await db.user.findUnique({ where: { id: pendingId } });
  if (!user || !user.isActive || !user.totpEnabled || !user.totpSecret) {
    await clearPendingUser();
    return { error: "Please sign in again." };
  }

  const throttle = await checkLoginThrottle(user.email, ip);
  if (!throttle.allowed) {
    const minutes = Math.ceil(throttle.retryAfterSeconds / 60);
    return {
      error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
    };
  }

  const result = await checkTotp(
    decryptSecret(user.totpSecret),
    String(formData.get("token") ?? ""),
    user.totpLastStep,
  );

  if (!result.ok) {
    await recordLoginAttempt(user.email, ip, false);
    await writeAudit({
      action: "login.totp_failed",
      entity: "User",
      entityId: user.id,
      after: { reason: result.reason },
    });
    return {
      error:
        result.reason === "replayed"
          ? "That code has already been used. Wait for your authenticator to show the next one."
          : "That code is not valid. Check your authenticator app and try again.",
    };
  }

  await db.user.update({
    where: { id: user.id },
    data: { totpLastStep: result.timeStep, lastLoginAt: new Date() },
  });
  await finishLogin(user.id, user.email);
  redirect("/nssadmin");
}

/** Step 2b — a single-use recovery code, for a lost authenticator. */
export async function recoveryCodeAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const pendingId = await getPendingUserId();
  if (!pendingId) return { error: "That took too long. Please sign in again." };

  const { ip } = await requestMeta();
  const db = requireDb();
  const user = await db.user.findUnique({ where: { id: pendingId } });
  if (!user || !user.isActive) {
    await clearPendingUser();
    return { error: "Please sign in again." };
  }

  const throttle = await checkLoginThrottle(user.email, ip);
  if (!throttle.allowed) return { error: "Too many attempts. Try again later." };

  const code = normaliseRecoveryCode(String(formData.get("code") ?? ""));
  if (!code) return { error: "Enter one of your recovery codes." };

  // Stored hashed, so this is a lookup by hash rather than a scan-and-compare.
  const match = await db.recoveryCode.findFirst({
    where: { userId: user.id, codeHash: hashToken(code), usedAt: null },
  });

  if (!match) {
    await recordLoginAttempt(user.email, ip, false);
    await writeAudit({
      action: "login.totp_failed",
      entity: "User",
      entityId: user.id,
      after: { reason: "bad-recovery-code" },
    });
    return { error: "That recovery code is not valid, or has already been used." };
  }

  await db.recoveryCode.update({
    where: { id: match.id },
    data: { usedAt: new Date() },
  });
  await writeAudit({
    action: "login.recovery_used",
    entity: "User",
    entityId: user.id,
  });
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await finishLogin(user.id, user.email);
  redirect("/nssadmin?recovery=1");
}

/**
 * Step 2c — first sign-in: enrol an authenticator before anything else.
 *
 * The candidate secret round-trips through the form encrypted, and is committed
 * only once the user has proved they can produce a code from it. That ordering
 * matters: an account is never marked TOTP-enabled with a secret nobody holds,
 * which would lock the account out permanently.
 *
 * The generated recovery codes are *returned* rather than redirected to. They
 * are shown exactly once and must never appear in a URL, a cookie or the
 * database in plaintext.
 */
export async function enrolTotpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const pendingId = await getPendingUserId();
  if (!pendingId) return { error: "That took too long. Please sign in again." };

  const db = requireDb();
  const user = await db.user.findUnique({ where: { id: pendingId } });
  if (!user || !user.isActive) {
    await clearPendingUser();
    return { error: "Please sign in again." };
  }
  if (user.totpEnabled) {
    return { error: "An authenticator is already set up for this account." };
  }

  const encrypted = String(formData.get("secret") ?? "");
  let secret: string;
  try {
    secret = decryptSecret(encrypted);
  } catch {
    return { error: "Your setup session expired. Reload the page and start again." };
  }

  const result = await checkTotp(secret, String(formData.get("token") ?? ""), null);
  if (!result.ok) {
    return {
      error:
        "That code is not valid. Make sure you scanned the QR code, then enter the current 6-digit code.",
    };
  }

  const codes = createRecoveryCodes();
  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: {
        totpSecret: encryptSecret(secret),
        totpEnabled: true,
        totpLastStep: result.timeStep,
        lastLoginAt: new Date(),
      },
    }),
    db.recoveryCode.deleteMany({ where: { userId: user.id } }),
    db.recoveryCode.createMany({
      data: codes.map((c) => ({ userId: user.id, codeHash: hashToken(c) })),
    }),
  ]);

  await writeAudit({ action: "totp.enrolled", entity: "User", entityId: user.id });

  // Deliberately NOT signing in yet.
  //
  // Creating the session here caused the recovery codes to be lost: the action's
  // re-render re-runs the setup page, whose "already signed in" guard redirects
  // to the dashboard, discarding the only screen on which the codes are ever
  // shown. The user is signed in by `completeEnrolmentAction` instead, once they
  // have confirmed they saved them.
  //
  // The pending window is refreshed so reading ten codes off the screen is not a
  // race against a five-minute timer that started at the password step, and the
  // enrolment flag stops this page's own `totpEnabled` guard from redirecting
  // away before the codes have been rendered.
  await setPendingUser(user.id);
  await setEnrolmentFlag(user.id);

  return { recoveryCodes: codes };
}

/**
 * Finishes first-run enrolment after the recovery codes have been acknowledged.
 * Safe to call only for a user who has just completed TOTP setup.
 */
export async function completeEnrolmentAction(): Promise<void> {
  const pendingId = await getPendingUserId();
  if (!pendingId) redirect("/nssadmin/login");

  const user = await requireDb().user.findUnique({ where: { id: pendingId } });
  if (!user || !user.isActive || !user.totpEnabled) redirect("/nssadmin/login");

  await requireDb().user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  await clearEnrolmentFlag();
  await finishLogin(user.id, user.email);
  redirect("/nssadmin");
}

async function finishLogin(userId: string, email: string): Promise<void> {
  await clearPendingUser();
  await clearLoginFailures(email);
  await createSession(userId);
  await writeAudit({
    userId,
    action: "login.success",
    entity: "User",
    entityId: userId,
  });
}

export async function logoutAction(): Promise<void> {
  const user = await getSessionUser();
  if (user) {
    await writeAudit({
      userId: user.id,
      action: "logout",
      entity: "User",
      entityId: user.id,
    });
  }
  await destroySession();
  redirect("/nssadmin/login");
}
