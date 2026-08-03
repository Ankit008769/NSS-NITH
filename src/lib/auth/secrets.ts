import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

import { env } from "@/lib/env";

/**
 * Symmetric encryption for the one secret we must be able to read back: the
 * user's TOTP seed. Everything else (passwords, session tokens, recovery codes)
 * is hashed one-way and never decrypted.
 *
 * AES-256-GCM with a random 12-byte IV per record and the auth tag stored
 * alongside, so a tampered ciphertext fails to decrypt rather than yielding
 * garbage. The key is derived from AUTH_SECRET via HKDF with a distinct info
 * string, so the same secret can safely key other things later.
 */

const KEY_INFO = "nss-nith/totp-secret/v1";
const MAC_INFO = "nss-nith/cookie-mac/v1";
const MIN_SECRET_LENGTH = 32;

let cachedKey: Buffer | null = null;
let cachedMacKey: Buffer | null = null;

/**
 * Fails loudly and specifically. The public site is allowed to build and run
 * without AUTH_SECRET; the admin panel is not, and a vague "decryption failed"
 * three layers down would waste someone's afternoon.
 */
function key(): Buffer {
  if (cachedKey) return cachedKey;

  const secret = env.AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "AUTH_SECRET is not set — the admin panel cannot start. " +
        "Generate one with: openssl rand -base64 32",
    );
  }
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `AUTH_SECRET must be at least ${MIN_SECRET_LENGTH} characters (got ${secret.length}). ` +
        "Generate one with: openssl rand -base64 32",
    );
  }

  cachedKey = Buffer.from(
    hkdfSync("sha256", Buffer.from(secret, "utf8"), Buffer.alloc(0), KEY_INFO, 32),
  );
  return cachedKey;
}

/** Returns `v1.<iv>.<tag>.<ciphertext>`, all base64url. */
export function encryptSecret(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const ct = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    ct.toString("base64url"),
  ].join(".");
}

export function decryptSecret(payload: string): string {
  const [version, ivB64, tagB64, ctB64] = payload.split(".");
  if (version !== "v1" || !ivB64 || !tagB64 || !ctB64) {
    throw new Error("Malformed encrypted secret.");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key(),
    Buffer.from(ivB64, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(ctB64, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

/**
 * Session and recovery tokens are high-entropy random values, so a plain SHA-256
 * is the right primitive — there is nothing to brute-force, and a slow KDF here
 * would only tax every request. Passwords are a different problem; see
 * ./password.ts.
 */
export const hashToken = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

export const randomToken = (bytes = 32): string =>
  randomBytes(bytes).toString("base64url");

/** Constant-time string compare, for anything an attacker can submit repeatedly. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

// ---------------------------------------------------------------------------
// Keyed MAC for tamper-evident cookies
// ---------------------------------------------------------------------------

function macKey(): Buffer {
  if (cachedMacKey) return cachedMacKey;
  // Reuses key()'s AUTH_SECRET validation, then derives a *separate* key so the
  // MAC and the TOTP encryption key never share material.
  const base = key();
  cachedMacKey = Buffer.from(
    hkdfSync("sha256", base, Buffer.alloc(0), MAC_INFO, 32),
  );
  return cachedMacKey;
}

/**
 * Signs `payload` so it can be handed to the client and trusted on return.
 *
 * This must be keyed. An unkeyed digest is not a signature — anyone can compute
 * SHA-256 of a value they chose, which would let a caller mint their own
 * "password already checked" cookie.
 */
export function signPayload(payload: string): string {
  return createHmac("sha256", macKey()).update(payload).digest("base64url");
}

export function verifyPayload(payload: string, mac: string): boolean {
  return safeEqual(signPayload(payload), mac);
}
