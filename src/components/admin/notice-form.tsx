"use client";

import { useActionState, useState } from "react";

import {
  Field,
  FormError,
  FormNotice,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import {
  createNoticeAction,
  updateNoticeAction,
} from "@/server/admin/actions/notices";
import { EMPTY_STATE } from "@/server/admin/actions/types";
import { slugify } from "@/lib/slug";

const CATEGORIES = [
  ["GENERAL", "General"],
  ["RECRUITMENT", "Recruitment"],
  ["CAMP", "Camp"],
  ["EVENT", "Event"],
  ["RESULT", "Result"],
  ["CIRCULAR", "Circular"],
  ["URGENT", "Urgent"],
] as const;

export type NoticeFormValues = {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  session: string;
  isPinned: boolean;
  publishAt: string;
  expireAt: string;
  isDraft: boolean;
};

export function NoticeForm({
  initial,
  mode,
}: {
  initial: NoticeFormValues;
  mode: "create" | "edit";
}) {
  const [state, formAction] = useActionState(
    mode === "create" ? createNoticeAction : updateNoticeAction,
    EMPTY_STATE,
  );
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");

  // While the slug has not been edited by hand, keep it in step with the title.
  const effectiveSlug = slugTouched ? slug : slugify(title);

  return (
    <form action={formAction} noValidate className="max-w-3xl">
      <FormError>{state.error}</FormError>
      <FormNotice>{state.notice}</FormNotice>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <Field label="Title" name="title" required>
        <input
          id="title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          maxLength={200}
          className={inputClass}
        />
      </Field>

      <Field
        label="Web address"
        name="slug"
        hint={
          initial.isDraft
            ? `The notice will live at /notices/${effectiveSlug || "…"}. Editable until it is published.`
            : `Fixed at /notices/${initial.slug} — the address is already public and may have been shared.`
        }
      >
        <input
          id="slug"
          name="slug"
          value={effectiveSlug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          readOnly={!initial.isDraft}
          aria-readonly={!initial.isDraft}
          className={`${inputClass} ${initial.isDraft ? "" : "bg-ink-100 text-ink-500"}`}
        />
      </Field>

      <Field
        label="Summary"
        name="summary"
        hint="One or two lines. Shown in the notices list and in search results."
        required
      >
        <textarea
          id="summary"
          name="summary"
          defaultValue={initial.summary}
          required
          rows={2}
          maxLength={500}
          className={`${inputClass} min-h-20 py-2`}
        />
      </Field>

      <Field
        label="Notice text"
        name="body"
        hint="Leave a blank line between paragraphs."
      >
        <textarea
          id="body"
          name="body"
          defaultValue={initial.body}
          rows={12}
          className={`${inputClass} min-h-56 py-2 leading-relaxed`}
        />
      </Field>

      <div className="grid gap-x-5 sm:grid-cols-2">
        <Field label="Category" name="category" required>
          <select
            id="category"
            name="category"
            defaultValue={initial.category}
            className={inputClass}
          >
            {CATEGORIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Session" name="session" hint="For example 2026-27.">
          <input
            id="session"
            name="session"
            defaultValue={initial.session}
            maxLength={20}
            className={inputClass}
          />
        </Field>

        <Field
          label="Publish date and time"
          name="publishAt"
          hint="Leave blank to use the moment you publish. A future date schedules it."
        >
          <input
            id="publishAt"
            name="publishAt"
            type="datetime-local"
            defaultValue={initial.publishAt}
            className={inputClass}
          />
        </Field>

        <Field
          label="Expiry date and time"
          name="expireAt"
          hint="Optional. The notice leaves the public list after this."
        >
          <input
            id="expireAt"
            name="expireAt"
            type="datetime-local"
            defaultValue={initial.expireAt}
            className={inputClass}
          />
        </Field>
      </div>

      <label className="mb-5 flex items-start gap-2.5 text-sm text-ink-900">
        <input
          type="checkbox"
          name="isPinned"
          defaultChecked={initial.isPinned}
          className="mt-0.5 h-5 w-5 shrink-0"
        />
        <span>
          Pin to the top of the notices list
          <span className="block text-ink-500">
            Use sparingly — pinning everything pins nothing.
          </span>
        </span>
      </label>

      <SubmitButton pendingLabel="Saving…">
        {mode === "create" ? "Create draft" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
