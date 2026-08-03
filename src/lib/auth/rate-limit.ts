import "server-only";

import { requireDb } from "@/server/db";

/**
 * Login throttling, per doc 03 §4 (5 attempts / 15 min / IP).
 *
 * Backed by the database rather than a process-local map, so the limit survives a
 * restart and holds across instances. Both the account and the source address are
 * counted: the account limit stops someone grinding one inbox, the IP limit stops
 * someone spraying one password across many accounts.
 */

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_EMAIL = 5;
const MAX_PER_IP = 20;

export type ThrottleResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export async function checkLoginThrottle(
  email: string,
  ip: string,
): Promise<ThrottleResult> {
  const db = requireDb();
  const since = new Date(Date.now() - WINDOW_MS);
  const normalisedEmail = email.trim().toLowerCase();

  const [emailFails, ipFails] = await Promise.all([
    db.loginAttempt.count({
      where: { email: normalisedEmail, successful: false, createdAt: { gte: since } },
    }),
    db.loginAttempt.count({
      where: { ip, successful: false, createdAt: { gte: since } },
    }),
  ]);

  if (emailFails >= MAX_PER_EMAIL || ipFails >= MAX_PER_IP) {
    const oldest = await db.loginAttempt.findFirst({
      where: {
        successful: false,
        createdAt: { gte: since },
        OR: [{ email: normalisedEmail }, { ip }],
      },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true },
    });
    const retryAt = (oldest?.createdAt.getTime() ?? Date.now()) + WINDOW_MS;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((retryAt - Date.now()) / 1000)),
    };
  }

  return { allowed: true };
}

export async function recordLoginAttempt(
  email: string,
  ip: string,
  successful: boolean,
): Promise<void> {
  await requireDb().loginAttempt.create({
    data: { email: email.trim().toLowerCase(), ip, successful },
  });
}

/** A successful sign-in clears the account's failure budget. */
export async function clearLoginFailures(email: string): Promise<void> {
  await requireDb().loginAttempt.deleteMany({
    where: { email: email.trim().toLowerCase(), successful: false },
  });
}

/** Housekeeping — called opportunistically, cheap enough to run on login. */
export async function pruneOldLoginAttempts(): Promise<void> {
  await requireDb()
    .loginAttempt.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    })
    .catch(() => {});
}
