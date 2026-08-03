"use client";

import { useActionState, useState } from "react";

import {
  Field,
  FormError,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import { LoginShell } from "@/components/admin/login-shell";
import {
  recoveryCodeAction,
  verifyTotpAction,
} from "@/server/admin/actions/auth";
import { EMPTY_STATE } from "@/server/admin/actions/types";

export function VerifyForm() {
  const [useRecovery, setUseRecovery] = useState(false);
  const [totpState, totpFormAction] = useActionState(verifyTotpAction, EMPTY_STATE);
  const [recoveryState, recoveryFormAction] = useActionState(
    recoveryCodeAction,
    EMPTY_STATE,
  );

  if (useRecovery) {
    return (
      <LoginShell
        title="Use a recovery code"
        lead="Enter one of the recovery codes you saved when you set up your authenticator. Each code works once."
      >
        <form action={recoveryFormAction} noValidate>
          <FormError>{recoveryState.error}</FormError>
          <Field label="Recovery code" name="code" hint="For example: A1B2C-D3E4F" required>
            <input
              id="code"
              name="code"
              type="text"
              autoComplete="one-time-code"
              autoCapitalize="characters"
              spellCheck={false}
              required
              className={inputClass}
            />
          </Field>
          <SubmitButton className="w-full" pendingLabel="Checking…">
            Sign in
          </SubmitButton>
        </form>
        <button
          type="button"
          onClick={() => setUseRecovery(false)}
          className="mt-4 min-h-11 text-sm font-semibold text-navy-600 underline"
        >
          Use my authenticator app instead
        </button>
      </LoginShell>
    );
  }

  return (
    <LoginShell
      title="Enter your code"
      lead="Open your authenticator app and enter the current 6-digit code."
    >
      <form action={totpFormAction} noValidate>
        <FormError>{totpState.error}</FormError>
        <Field label="6-digit code" name="token" required>
          <input
            id="token"
            name="token"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={7}
            // The rule guards against disorienting autofocus on content-rich
            // pages. This page exists solely to accept a 6-digit code that
            // expires in 30 seconds, and there is exactly one control — landing
            // focus here is what every user, including screen-reader users,
            // expects. Kept deliberately.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            required
            className={`${inputClass} font-mono tracking-[0.4em]`}
            data-tabular
          />
        </Field>
        <SubmitButton className="w-full" pendingLabel="Checking…">
          Sign in
        </SubmitButton>
      </form>
      <button
        type="button"
        onClick={() => setUseRecovery(true)}
        className="mt-4 min-h-11 text-sm font-semibold text-navy-600 underline"
      >
        I do not have my authenticator
      </button>
    </LoginShell>
  );
}
