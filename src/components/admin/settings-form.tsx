"use client";

import { useActionState } from "react";

import {
  Field, FormError, FormNotice, inputClass, SubmitButton,
} from "@/components/admin/form-controls";
import { saveSettingAction } from "@/server/admin/actions/settings";
import { EMPTY_STATE } from "@/server/admin/actions/types";
import type { SettingField } from "@/server/admin/settings-schema";

export function SettingsForm({
  settingKey,
  label,
  description,
  fields,
  values,
}: {
  settingKey: string;
  label: string;
  description: string;
  fields: readonly SettingField[];
  values: Record<string, unknown>;
}) {
  const [state, formAction] = useActionState(saveSettingAction, EMPTY_STATE);

  return (
    <section className="mb-8 max-w-3xl rounded-md border border-ink-300 bg-paper p-5">
      <h2 className="text-h4">{label}</h2>
      <p className="mt-1 mb-4 text-sm text-ink-700">{description}</p>

      <form action={formAction} noValidate>
        <FormError>{state.error}</FormError>
        <FormNotice>{state.notice}</FormNotice>
        <input type="hidden" name="__key" value={settingKey} />

        {fields.map((field) => {
          const raw = values[field.name];

          if (field.kind === "checkbox") {
            return (
              <label key={field.name} className="mb-4 flex items-start gap-2.5 text-sm text-ink-900">
                <input
                  type="checkbox"
                  name={field.name}
                  defaultChecked={raw === true}
                  className="mt-0.5 h-5 w-5 shrink-0"
                />
                <span>
                  {field.label}
                  {field.hint && <span className="block text-ink-500">{field.hint}</span>}
                </span>
              </label>
            );
          }

          const value = raw === null || raw === undefined ? "" : String(raw);
          return (
            <Field
              key={field.name}
              label={field.label}
              name={field.name}
              {...(field.hint ? { hint: field.hint } : {})}
            >
              {field.kind === "textarea" ? (
                <textarea
                  id={field.name}
                  name={field.name}
                  defaultValue={value}
                  rows={3}
                  className={`${inputClass} min-h-20 py-2`}
                />
              ) : (
                <input
                  id={field.name}
                  name={field.name}
                  type={field.kind === "url" ? "url" : "text"}
                  defaultValue={value}
                  className={inputClass}
                />
              )}
            </Field>
          );
        })}

        <SubmitButton pendingLabel="Saving…">Save {label.toLowerCase()}</SubmitButton>
      </form>
    </section>
  );
}
