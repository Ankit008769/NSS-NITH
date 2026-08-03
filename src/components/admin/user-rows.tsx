"use client";

import { useActionState } from "react";

import { inputClass, SubmitButton } from "@/components/admin/form-controls";
import {
  resetPasswordAction,
  resetTotpAction,
  updateUserAction,
} from "@/server/admin/actions/users";
import { EMPTY_STATE } from "@/server/admin/actions/types";

export type UserRow = {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  totpEnabled: boolean;
  lastLoginAt: string | null;
  isSelf: boolean;
};

const ROLES = [
  ["CONTRIBUTOR", "Contributor — drafts only"],
  ["EDITOR", "Editor — can publish"],
  ["PROGRAMME_OFFICER", "Programme Officer — inbox and audit"],
  ["SUPER_ADMIN", "Super administrator — everything"],
] as const;

export function UserRowCard({ user }: { user: UserRow }) {
  const [state, formAction] = useActionState(updateUserAction, EMPTY_STATE);
  const [pwState, pwAction] = useActionState(resetPasswordAction, EMPTY_STATE);

  return (
    <li className="rounded-md border border-ink-300 bg-paper p-4">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-semibold text-ink-900">{user.name}</span>
        <span className="text-sm text-ink-500">{user.email}</span>
        {user.isSelf && (
          <span className="rounded-full border border-navy-300 bg-navy-50 px-2 py-0.5 text-xs font-semibold text-navy-800">
            You
          </span>
        )}
        <span
          className={`ml-auto rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            user.totpEnabled
              ? "border-success bg-paper text-success"
              : "border-warning bg-gold-100 text-ink-900"
          }`}
        >
          {user.totpEnabled ? "Authenticator set up" : "Awaiting first sign-in"}
        </span>
      </div>

      <p className="mt-1 text-sm text-ink-500">
        {user.lastLoginAt ? `Last signed in ${user.lastLoginAt}` : "Never signed in"}
      </p>

      <form action={formAction} className="mt-3 flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={user.id} />
        <div>
          <label htmlFor={`role-${user.id}`} className="block text-sm font-medium text-ink-900">
            Role
          </label>
          <select
            id={`role-${user.id}`}
            name="role"
            defaultValue={user.role}
            className={`${inputClass} mt-1 w-auto min-w-64`}
          >
            {ROLES.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>

        <label className="flex min-h-11 items-center gap-2 text-sm text-ink-900">
          <input type="checkbox" name="isActive" defaultChecked={user.isActive} className="h-5 w-5" />
          Active
        </label>

        <SubmitButton variant="secondary" pendingLabel="Saving…">Save</SubmitButton>

        <span role="status" className="text-sm">
          {state.error && <span className="font-medium text-red-600">{state.error}</span>}
          {state.notice && <span className="font-medium text-success">{state.notice}</span>}
        </span>
      </form>

      <details className="mt-3 border-t border-ink-300 pt-3">
        <summary className="min-h-11 cursor-pointer text-sm font-semibold text-navy-600">
          Recovery options
        </summary>

        <form action={pwAction} className="mt-3 flex flex-wrap items-end gap-3">
          <input type="hidden" name="id" value={user.id} />
          <div>
            <label htmlFor={`pw-${user.id}`} className="block text-sm font-medium text-ink-900">
              Set a temporary password
            </label>
            <input
              id={`pw-${user.id}`}
              name="password"
              type="password"
              autoComplete="new-password"
              className={`${inputClass} mt-1 w-auto min-w-64`}
            />
          </div>
          <SubmitButton variant="secondary" pendingLabel="Resetting…">Reset password</SubmitButton>
          <span role="status" className="text-sm">
            {pwState.error && <span className="font-medium text-red-600">{pwState.error}</span>}
            {pwState.notice && <span className="font-medium text-success">{pwState.notice}</span>}
          </span>
        </form>
        <p className="mt-1 text-sm text-ink-500">
          Hand it over in person, not by email. They will be signed out everywhere.
        </p>

        {user.totpEnabled && (
          <form action={resetTotpAction} className="mt-4">
            <input type="hidden" name="id" value={user.id} />
            <button
              type="submit"
              className="min-h-11 rounded-md border border-red-600 px-4 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Clear their authenticator
            </button>
            <p className="mt-1 text-sm text-ink-500">
              For a lost phone with no recovery codes left. They will set up a new
              authenticator on their next sign-in, and their existing recovery
              codes stop working.
            </p>
          </form>
        )}
      </details>
    </li>
  );
}
