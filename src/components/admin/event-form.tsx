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
  createEventAction,
  updateEventAction,
} from "@/server/admin/actions/events";
import { EMPTY_STATE } from "@/server/admin/actions/types";
import { slugify } from "@/lib/slug";

export type EventFormValues = {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  wingId: string;
  venue: string;
  startAt: string;
  endAt: string;
  isAllDay: boolean;
  registrationUrl: string;
  registrationDeadline: string;
  volunteersCount: string;
  beneficiaries: string;
  coverAlt: string;
  isDraft: boolean;
};

export function EventForm({
  initial,
  mode,
  wings,
}: {
  initial: EventFormValues;
  mode: "create" | "edit";
  wings: { id: string; name: string }[];
}) {
  const [state, formAction] = useActionState(
    mode === "create" ? createEventAction : updateEventAction,
    EMPTY_STATE,
  );
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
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
          className={inputClass}
        />
      </Field>

      <Field
        label="Web address"
        name="slug"
        hint={
          initial.isDraft
            ? `The event will live at /events/${effectiveSlug || "…"}.`
            : `Fixed at /events/${initial.slug} — already public.`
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

      <Field label="Summary" name="summary" required>
        <textarea
          id="summary"
          name="summary"
          defaultValue={initial.summary}
          required
          rows={2}
          className={`${inputClass} min-h-20 py-2`}
        />
      </Field>

      <Field label="Description" name="body" hint="Leave a blank line between paragraphs.">
        <textarea
          id="body"
          name="body"
          defaultValue={initial.body}
          rows={10}
          className={`${inputClass} min-h-48 py-2 leading-relaxed`}
        />
      </Field>

      <div className="grid gap-x-5 sm:grid-cols-2">
        <Field label="Wing" name="wingId">
          <select id="wingId" name="wingId" defaultValue={initial.wingId} className={inputClass}>
            <option value="">— none —</option>
            {wings.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </Field>

        <Field label="Venue" name="venue" required>
          <input id="venue" name="venue" defaultValue={initial.venue} required className={inputClass} />
        </Field>

        <Field label="Starts" name="startAt" required>
          <input
            id="startAt"
            name="startAt"
            type="datetime-local"
            defaultValue={initial.startAt}
            required
            className={inputClass}
          />
        </Field>

        <Field label="Ends" name="endAt" hint="Leave blank for a single-session event.">
          <input
            id="endAt"
            name="endAt"
            type="datetime-local"
            defaultValue={initial.endAt}
            className={inputClass}
          />
        </Field>

        <Field label="Registration link" name="registrationUrl" hint="Full URL, including https://">
          <input
            id="registrationUrl"
            name="registrationUrl"
            type="url"
            defaultValue={initial.registrationUrl}
            className={inputClass}
          />
        </Field>

        <Field label="Registration closes" name="registrationDeadline">
          <input
            id="registrationDeadline"
            name="registrationDeadline"
            type="datetime-local"
            defaultValue={initial.registrationDeadline}
            className={inputClass}
          />
        </Field>

        <Field label="Volunteers who took part" name="volunteersCount" hint="Fill in after the event.">
          <input
            id="volunteersCount"
            name="volunteersCount"
            type="number"
            min={0}
            defaultValue={initial.volunteersCount}
            className={inputClass}
          />
        </Field>

        <Field label="People reached" name="beneficiaries">
          <input
            id="beneficiaries"
            name="beneficiaries"
            type="number"
            min={0}
            defaultValue={initial.beneficiaries}
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Cover photograph description"
        name="coverAlt"
        hint="Describes the cover image for screen readers. The photo itself is attached from the media library."
      >
        <input
          id="coverAlt"
          name="coverAlt"
          defaultValue={initial.coverAlt}
          placeholder={`Photograph from ${title || "this event"}`}
          className={inputClass}
        />
      </Field>

      <label className="mb-5 flex items-start gap-2.5 text-sm text-ink-900">
        <input
          type="checkbox"
          name="isAllDay"
          defaultChecked={initial.isAllDay}
          className="mt-0.5 h-5 w-5 shrink-0"
        />
        <span>All-day event (hide the start and end times)</span>
      </label>

      <SubmitButton pendingLabel="Saving…">
        {mode === "create" ? "Create draft" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
