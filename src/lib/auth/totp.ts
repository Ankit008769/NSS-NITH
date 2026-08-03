import "server-only";

import { NobleCryptoPlugin, ScureBase32Plugin, TOTP } from "otplib";
import QRCode from "qrcode";

import { siteConfig } from "@/lib/site-config";

import { randomToken } from "./secrets";

/**
 * TOTP enrolment and verification. Mandatory for every admin account (doc 03 §4).
 *
 * Uses otplib v13's `TOTP` class rather than the generic functional `verify`:
 * the functional export returns a TOTP-or-HOTP union, and only the TOTP arm
 * carries the `timeStep` this module needs for replay protection.
 *
 * Note that v13 takes `epochTolerance` in **seconds**; v12 took a window in
 * steps.
 */

/** ±1 time step of clock drift. Enough for a phone that is slightly off, no more. */
const DRIFT_TOLERANCE_SECONDS = 30;

/** Plugins are explicit so the crypto and Base32 implementations are visible. */
function totp(secret?: string): TOTP {
  return new TOTP({
    ...(secret === undefined ? {} : { secret }),
    issuer: `${siteConfig.shortName} Admin`,
    crypto: new NobleCryptoPlugin(),
    base32: new ScureBase32Plugin(),
  });
}

export const createTotpSecret = (): string => totp().generateSecret();

export function totpUri(secret: string, email: string): string {
  return totp(secret).toURI({ label: email });
}

/**
 * Renders the enrolment QR as an inline SVG data URI.
 *
 * Generated locally and deliberately so — handing a TOTP seed to an external QR
 * service (the usual `chart.googleapis.com` trick) would post the shared secret
 * to a third party in a URL, which is exactly the thing it must never be.
 */
export function totpQrSvg(uri: string): Promise<string> {
  return QRCode.toString(uri, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 220,
  });
}

export type TotpCheck =
  | { ok: true; timeStep: number }
  | { ok: false; reason: "invalid" | "replayed" };

/**
 * @param afterStep the last time step already accepted for this user. otplib
 * rejects any token at or below it, so an observed code cannot be replayed inside
 * its own 30-second window.
 */
export async function checkTotp(
  secret: string,
  token: string,
  afterStep: number | null,
): Promise<TotpCheck> {
  const cleaned = token.replace(/\D/g, "");
  if (cleaned.length !== 6) return { ok: false, reason: "invalid" };

  const client = totp(secret);
  const result = await client.verify(cleaned, {
    epochTolerance: DRIFT_TOLERANCE_SECONDS,
    ...(afterStep === null ? {} : { afterTimeStep: afterStep }),
  });

  if (!result.valid) {
    // otplib collapses "wrong code" and "already-used step" into `valid: false`.
    // Re-check without replay protection to tell the two apart — a replayed code
    // deserves "that code was already used", not "incorrect", or the user will
    // sit there retyping a code that can never work.
    if (afterStep !== null) {
      const retry = await client.verify(cleaned, {
        epochTolerance: DRIFT_TOLERANCE_SECONDS,
      });
      if (retry.valid) return { ok: false, reason: "replayed" };
    }
    return { ok: false, reason: "invalid" };
  }

  return { ok: true, timeStep: result.timeStep };
}

/**
 * Ten single-use recovery codes, shown exactly once at enrolment. Stored hashed,
 * so a database leak does not yield a set of working second factors.
 */
export const RECOVERY_CODE_COUNT = 10;

export function createRecoveryCodes(): string[] {
  return Array.from({ length: RECOVERY_CODE_COUNT }, () => {
    // 20 base32-ish chars, grouped for legibility when read off paper.
    const raw = randomToken(12).replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    return `${raw.slice(0, 5)}-${raw.slice(5, 10)}`;
  });
}

export const normaliseRecoveryCode = (code: string): string =>
  code.trim().toUpperCase().replace(/\s+/g, "");
