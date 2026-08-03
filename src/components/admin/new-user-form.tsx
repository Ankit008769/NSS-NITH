"use client";

import { useActionState } from "react";

import {
  Field, FormError, inputClass, SubmitButton,
} from "@/components/admin/form-controls";
import { createUserAction } from "@/server/admin/actions/users";
import { EMPTY_STATE } from "@/server/admin/actions/types";

export function NewUserForm() {
  const [state, formAction] = useActionState(createUserAction, EMPTY_STATE);

  return (
    <form action={formAction} noValidate className="max-w-2xl">
      <FormError>{state.error}</FormError>

      <Field label="Full name" name="name" required>
        <input id="name" name="name" required className={inputClass} />
      </Field>

      <Field label="Email address" name="email" required hint="Use their institute address where possible.">
        <input id="email" name="email" type="email" autoComplete="off" required className={inputClass} />
      </Field>

      <Field label="Role" name="role" required>
        <select id="role" name="role" defaultValue="CONTRIBUTOR" className={inputClass}>
          <option value="CONTRIBUTOR">Contributor — can draft, cannot publish</option>
          <option value="EDITOR">Editor — can publish</option>
          <option value="PROGRAMME_OFFICER">Programme Officer — also reads the inbox and audit log</option>
          <option value="SUPER_ADMIN">Super administrator — everything, including accounts</option>
        </select>
      </Field>

      <Field
        label="Temporary password"
        name="password"
        required
        hint="At least 12 characters. Give it to them in person — not over email or WhatsApp."
      >
        <input
          id="password" name="password" type="password"
          autoComplete="new-password" required className={inputClass}
        />
      </Field>

      <p className="mb-5 rounded-md border border-navy-300 bg-navy-50 px-4 py-3 text-sm text-navy-800">
        They will be required to set up an authenticator app the first time they
        sign in. The authenticator secret is generated on their own device, so no
        administrator ever sees it.
      </p>

      <SubmitButton pendingLabel="Creating…">Create account</SubmitButton>
    </form>
  );
}
