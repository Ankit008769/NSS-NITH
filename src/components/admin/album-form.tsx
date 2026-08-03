"use client";

import { useActionState, useState } from "react";

import {
  Field, FormError, FormNotice, inputClass, SubmitButton,
} from "@/components/admin/form-controls";
import { saveAlbumAction } from "@/server/admin/actions/albums";
import { EMPTY_STATE } from "@/server/admin/actions/types";
import { slugify } from "@/lib/slug";

export type AlbumFormValues = {
  id?: string;
  slug: string;
  title: string;
  date: string;
  description: string;
  status: string;
  isDraft: boolean;
};

export function AlbumForm({ initial }: { initial: AlbumFormValues }) {
  const [state, formAction] = useActionState(saveAlbumAction, EMPTY_STATE);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const effectiveSlug = slugTouched ? slug : slugify(title);

  return (
    <form action={formAction} noValidate className="max-w-3xl">
      <FormError>{state.error}</FormError>
      <FormNotice>{state.notice}</FormNotice>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <Field label="Title" name="title" required>
        <input
          id="title" name="title" value={title}
          onChange={(e) => setTitle(e.target.value)}
          required className={inputClass}
        />
      </Field>

      <Field
        label="Web address"
        name="slug"
        hint={
          initial.isDraft
            ? `The album will live at /gallery/${effectiveSlug || "…"}.`
            : `Fixed at /gallery/${initial.slug} — already public.`
        }
      >
        <input
          id="slug" name="slug" value={effectiveSlug}
          onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }}
          readOnly={!initial.isDraft}
          aria-readonly={!initial.isDraft}
          className={`${inputClass} ${initial.isDraft ? "" : "bg-ink-100 text-ink-500"}`}
        />
      </Field>

      <div className="grid gap-x-5 sm:grid-cols-2">
        <Field label="Date" name="date" hint="When the photographs were taken.">
          <input id="date" name="date" type="date" defaultValue={initial.date} className={inputClass} />
        </Field>

        <Field label="Status" name="status" required>
          <select id="status" name="status" defaultValue={initial.status} className={inputClass}>
            <option value="DRAFT">Draft — not on the site</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
      </div>

      <Field label="Description" name="description">
        <textarea
          id="description" name="description" defaultValue={initial.description}
          rows={3} className={`${inputClass} min-h-20 py-2`}
        />
      </Field>

      <SubmitButton pendingLabel="Saving…">
        {initial.id ? "Save changes" : "Create album"}
      </SubmitButton>
    </form>
  );
}
