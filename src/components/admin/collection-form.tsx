"use client";

import { useActionState } from "react";

import {
  Field,
  FormError,
  FormNotice,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import { saveCollectionItemAction } from "@/server/admin/actions/collections";
import { EMPTY_STATE } from "@/server/admin/actions/types";
import type { FieldDef } from "@/server/admin/collections/types";

/** Renders whatever a collection declared. See server/admin/collections/types.ts. */
export function CollectionForm({
  collectionKey,
  singular,
  fields,
  values,
  id,
}: {
  collectionKey: string;
  singular: string;
  fields: FieldDef[];
  values: Record<string, unknown>;
  id?: string;
}) {
  const [state, formAction] = useActionState(saveCollectionItemAction, EMPTY_STATE);

  return (
    <form action={formAction} noValidate className="max-w-3xl">
      <FormError>{state.error}</FormError>
      <FormNotice>{state.notice}</FormNotice>
      <input type="hidden" name="__collection" value={collectionKey} />
      {id && <input type="hidden" name="id" value={id} />}

      {fields.map((field) => {
        const raw = values[field.name];
        const value = raw === null || raw === undefined ? "" : String(raw);

        if (field.kind === "checkbox") {
          return (
            <label
              key={field.name}
              className="mb-5 flex items-start gap-2.5 text-sm text-ink-900"
            >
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

        return (
          <Field
            key={field.name}
            label={field.label}
            name={field.name}
            {...(field.hint ? { hint: field.hint } : {})}
            {...(field.required ? { required: true } : {})}
          >
            {field.kind === "textarea" ||
            field.kind === "lines" ||
            field.kind === "paragraphs" ? (
              <textarea
                id={field.name}
                name={field.name}
                defaultValue={value}
                rows={field.kind === "paragraphs" ? 8 : 5}
                className={`${inputClass} min-h-28 py-2 leading-relaxed`}
              />
            ) : field.kind === "select" ? (
              <select
                id={field.name}
                name={field.name}
                defaultValue={value}
                className={inputClass}
              >
                {field.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : field.kind === "iconPath" ? (
              <div className="flex items-start gap-3">
                <input
                  id={field.name}
                  name={field.name}
                  defaultValue={value}
                  className={`${inputClass} font-mono text-sm`}
                />
                {/* Live preview: path data is easy to paste wrong, and an empty
                    SVG on the public page looks like a bug rather than a blank. */}
                <svg
                  viewBox="0 0 24 24"
                  width={40}
                  height={40}
                  aria-hidden="true"
                  className="shrink-0 rounded-md border border-ink-300 bg-paper p-1.5 text-navy-600"
                >
                  <path d={value} fill="none" stroke="currentColor" strokeWidth={1.6} />
                </svg>
              </div>
            ) : (
              <input
                id={field.name}
                name={field.name}
                type={
                  field.kind === "number"
                    ? "number"
                    : field.kind === "date"
                      ? "date"
                      : field.kind === "url"
                        ? "url"
                        : "text"
                }
                defaultValue={
                  field.kind === "date" && value ? value.slice(0, 10) : value
                }
                {...(field.max ? { maxLength: field.max } : {})}
                className={inputClass}
              />
            )}
          </Field>
        );
      })}

      <SubmitButton pendingLabel="Saving…">
        {id ? "Save changes" : `Add ${singular}`}
      </SubmitButton>
    </form>
  );
}
