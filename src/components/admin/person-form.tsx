"use client";

import { useActionState } from "react";

import {
  Field,
  FormError,
  FormNotice,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import {
  createPersonAction,
  updatePersonAction,
} from "@/server/admin/actions/people";
import { EMPTY_STATE } from "@/server/admin/actions/types";

const ROLES = [
  ["COORDINATOR", "Programme Coordinator"],
  ["PROGRAMME_OFFICER", "Programme Officer"],
  ["COUNCIL", "Student council"],
  ["VOLUNTEER", "Volunteer"],
  ["ALUMNI", "Alumnus / former officer"],
] as const;

export type PersonFormValues = {
  id?: string;
  name: string;
  role: string;
  designation: string;
  department: string;
  session: string;
  unit: string;
  branch: string;
  rollNumber: string;
  email: string;
  phone: string;
  order: number;
  isPublic: boolean;
  showContact: boolean;
  photoAlt: string;
};

export function PersonForm({
  initial,
  mode,
}: {
  initial: PersonFormValues;
  mode: "create" | "edit";
}) {
  const [state, formAction] = useActionState(
    mode === "create" ? createPersonAction : updatePersonAction,
    EMPTY_STATE,
  );

  return (
    <form action={formAction} noValidate className="max-w-3xl">
      <FormError>{state.error}</FormError>
      <FormNotice>{state.notice}</FormNotice>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid gap-x-5 sm:grid-cols-2">
        <Field label="Full name" name="name" required>
          <input id="name" name="name" defaultValue={initial.name} required className={inputClass} />
        </Field>

        <Field label="Role" name="role" required>
          <select id="role" name="role" defaultValue={initial.role} className={inputClass}>
            {ROLES.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </Field>

        <Field label="Designation" name="designation" hint="Shown under the name." required>
          <input
            id="designation"
            name="designation"
            defaultValue={initial.designation}
            required
            className={inputClass}
          />
        </Field>

        <Field label="Department" name="department">
          <input id="department" name="department" defaultValue={initial.department} className={inputClass} />
        </Field>

        <Field label="Session" name="session" hint="For example 2026-27.">
          <input id="session" name="session" defaultValue={initial.session} className={inputClass} />
        </Field>

        <Field label="Unit" name="unit" hint="Unit I / Unit II.">
          <input id="unit" name="unit" defaultValue={initial.unit} className={inputClass} />
        </Field>

        <Field label="Branch" name="branch">
          <input id="branch" name="branch" defaultValue={initial.branch} className={inputClass} />
        </Field>

        <Field label="Roll number" name="rollNumber">
          <input id="rollNumber" name="rollNumber" defaultValue={initial.rollNumber} className={inputClass} />
        </Field>

        <Field label="Email" name="email">
          <input id="email" name="email" type="email" defaultValue={initial.email} className={inputClass} />
        </Field>

        <Field label="Phone" name="phone">
          <input id="phone" name="phone" defaultValue={initial.phone} className={inputClass} />
        </Field>

        <Field
          label="Sort order"
          name="order"
          hint="Lower numbers appear first within the role."
        >
          <input
            id="order"
            name="order"
            type="number"
            min={0}
            defaultValue={initial.order}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Photograph description"
        name="photoAlt"
        hint="Describes the portrait for screen readers. Required before a photo can be attached; the photo itself is uploaded from the media library."
      >
        <input
          id="photoAlt"
          name="photoAlt"
          defaultValue={initial.photoAlt}
          placeholder={`Portrait of ${initial.name || "this person"}`}
          className={inputClass}
        />
      </Field>

      <fieldset className="mb-5 rounded-md border border-ink-300 p-4">
        <legend className="px-1 text-sm font-semibold text-ink-900">Visibility</legend>

        <label className="flex items-start gap-2.5 text-sm text-ink-900">
          <input
            type="checkbox"
            name="isPublic"
            defaultChecked={initial.isPublic}
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span>Show this person on the public website</span>
        </label>

        <label className="mt-3 flex items-start gap-2.5 text-sm text-ink-900">
          <input
            type="checkbox"
            name="showContact"
            defaultChecked={initial.showContact}
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span>
            Publish their email and phone number
            <span className="block text-ink-500">
              Off by default. Only tick this with the person&apos;s agreement — a
              public volunteer directory should not leak personal phone numbers.
            </span>
          </span>
        </label>
      </fieldset>

      <SubmitButton pendingLabel="Saving…">
        {mode === "create" ? "Add to roster" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
