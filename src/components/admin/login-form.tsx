"use client";

import { useActionState } from "react";

import {
  Field,
  FormError,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import { LoginShell } from "@/components/admin/login-shell";
import { loginAction } from "@/server/admin/actions/auth";
import { EMPTY_STATE } from "@/server/admin/actions/types";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, EMPTY_STATE);

  return (
    <LoginShell
      title="Sign in"
      lead="This area is for NSS office staff. You will also need your authenticator app."
      footer={
        <p>
          Trouble signing in? Contact the Programme Officer — accounts are created
          by the NSS office, not self-registered.
        </p>
      }
    >
      <form action={formAction} noValidate>
        <FormError>{state.error}</FormError>

        <Field label="Email address" name="email" required>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className={inputClass}
          />
        </Field>

        <Field label="Password" name="password" required>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputClass}
          />
        </Field>

        <SubmitButton className="w-full" pendingLabel="Checking…">
          Continue
        </SubmitButton>
      </form>
    </LoginShell>
  );
}
