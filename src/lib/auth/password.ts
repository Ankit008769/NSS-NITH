import "server-only";

import { randomBytes } from "node:crypto";

import { hash, verify } from "@node-rs/argon2";

/**
 * Argon2id, per doc 03 §4.
 *
 * Parameters follow the OWASP Password Storage Cheat Sheet's Argon2id baseline
 * (19 MiB memory, 2 iterations, 1 degree of parallelism). They are deliberately
 * written out rather than left to library defaults so that a future bump is a
 * visible, reviewable change.
 */

/**
 * `Algorithm.Argon2id`. Written as a literal because @node-rs/argon2 declares
 * `Algorithm` as an ambient `const enum`, which `isolatedModules` forbids
 * importing — the compiler cannot inline a value it does not emit.
 */
const ARGON2ID = 2;

const OPTIONS = {
  algorithm: ARGON2ID,
  memoryCost: 19_456, // KiB
  timeCost: 2,
  parallelism: 1,
} as const;

/**
 * Minimum length only. Composition rules ("one uppercase, one symbol") push people
 * towards `Password1!` and are explicitly discouraged by NIST SP 800-63B; length
 * plus a breach check is the useful pair.
 */
export const MIN_PASSWORD_LENGTH = 12;

export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (password.length > 256) {
    return "Password must be 256 characters or fewer.";
  }
  return null;
}

export const hashPassword = (password: string): Promise<string> =>
  hash(password, OPTIONS);

/**
 * Never throws on a malformed stored hash — a corrupt row should read as "wrong
 * password", not as a 500 that tells an attacker the account exists.
 */
export async function verifyPassword(
  storedHash: string,
  password: string,
): Promise<boolean> {
  try {
    return await verify(storedHash, password);
  } catch {
    return false;
  }
}

let dummy: Promise<string> | null = null;

/**
 * A real Argon2id hash of a random value, for verifying against when no user
 * matched. Login must take the same time whether or not the account exists, or
 * the form becomes an account-enumeration oracle.
 *
 * It is computed rather than hard-coded on purpose: a hand-written constant that
 * is not a parseable Argon2 string fails instantly, which would silently defeat
 * the very thing it is here for.
 */
export function dummyHash(): Promise<string> {
  dummy ??= hash(randomBytes(32).toString("hex"), OPTIONS);
  return dummy;
}
