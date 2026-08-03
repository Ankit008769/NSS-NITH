import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SetupForm } from "@/components/admin/setup-form";
import { encryptSecret } from "@/lib/auth/secrets";
import {
  getPendingUserId,
  getSessionUser,
  hasEnrolmentFlag,
} from "@/lib/auth/session";
import { createTotpSecret, totpQrSvg, totpUri } from "@/lib/auth/totp";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Set up two-factor authentication" };

/**
 * First sign-in: enrolling an authenticator is mandatory and cannot be skipped
 * (doc 03 §4).
 *
 * The secret is minted here, on the server, and handed to the browser in two
 * forms: as a QR code / typed string for the user's authenticator app, and
 * encrypted in a hidden field so the submit can prove which secret was being
 * enrolled. It is written to the database only after a valid code comes back —
 * so an interrupted setup leaves the account exactly as it was, rather than
 * TOTP-enabled with a secret nobody holds.
 */
export default async function SetupPage() {
  if (await getSessionUser()) redirect("/nssadmin");

  const pendingId = await getPendingUserId();
  if (!pendingId) redirect("/nssadmin/login");

  const user = await requireDb().user.findUnique({
    where: { id: pendingId },
    select: { email: true, totpEnabled: true },
  });
  if (!user) redirect("/nssadmin/login");
  // `totpEnabled` also becomes true the instant enrolment succeeds, and this page
  // re-runs as part of that Server Action's response. Redirecting then would
  // discard the recovery-codes screen, which is the only time those codes exist.
  if (user.totpEnabled && !(await hasEnrolmentFlag(pendingId))) {
    redirect("/nssadmin/login/verify");
  }

  const secret = createTotpSecret();
  const uri = totpUri(secret, user.email);
  const qrSvg = await totpQrSvg(uri);

  return (
    <SetupForm
      email={user.email}
      secret={secret}
      encryptedSecret={encryptSecret(secret)}
      qrSvg={qrSvg}
    />
  );
}
