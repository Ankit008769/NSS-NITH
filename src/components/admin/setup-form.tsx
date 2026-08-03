"use client";

import { useActionState } from "react";

import {
  Field,
  FormError,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import { LoginShell } from "@/components/admin/login-shell";
import { RecoveryCodes } from "@/components/admin/recovery-codes";
import { enrolTotpAction } from "@/server/admin/actions/auth";
import { EMPTY_STATE } from "@/server/admin/actions/types";

export function SetupForm({
  email,
  secret,
  encryptedSecret,
  qrSvg,
}: {
  email: string;
  secret: string;
  encryptedSecret: string;
  qrSvg: string;
}) {
  const [state, formAction] = useActionState(enrolTotpAction, EMPTY_STATE);

  // Enrolment succeeded: show the codes once, then let them into the panel.
  if (state.recoveryCodes) {
    return <RecoveryCodes codes={state.recoveryCodes} />;
  }

  return (
    <LoginShell
      title="Set up two-factor authentication"
      lead="Every NSS admin account needs an authenticator app. This is a one-time setup."
    >
      <ol className="mb-5 list-decimal space-y-2 pl-5 text-sm text-ink-700">
        <li>
          Install an authenticator app — Google Authenticator, Microsoft
          Authenticator or Aegis all work.
        </li>
        <li>Scan this QR code, or type the key below into the app.</li>
        <li>Enter the 6-digit code the app shows.</li>
      </ol>

      {/* Rendered server-side by the `qrcode` package. The secret is never sent
          to an external QR service — that would publish it in a third-party URL. */}
      <div
        className="mx-auto w-fit rounded-md border border-ink-300 bg-paper p-3"
        dangerouslySetInnerHTML={{ __html: qrSvg }}
        role="img"
        aria-label={`QR code to add ${email} to your authenticator app`}
      />

      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer text-sm font-semibold text-navy-600">
          Can&apos;t scan the code?
        </summary>
        <p className="mt-2 text-sm text-ink-700">
          Enter this key manually in your authenticator app:
        </p>
        <code className="mt-2 block rounded-md border border-ink-300 bg-ink-100 px-3 py-2 font-mono text-sm break-all text-ink-900">
          {secret}
        </code>
      </details>

      <form action={formAction} noValidate className="mt-5">
        <FormError>{state.error}</FormError>
        <input type="hidden" name="secret" value={encryptedSecret} />

        <Field label="6-digit code from your app" name="token" required>
          <input
            id="token"
            name="token"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={7}
            required
            className={`${inputClass} font-mono tracking-[0.4em]`}
            data-tabular
          />
        </Field>

        <SubmitButton className="w-full" pendingLabel="Verifying…">
          Confirm and continue
        </SubmitButton>
      </form>
    </LoginShell>
  );
}
