"use client";

import { useActionState } from "react";

import { inputClass, SubmitButton } from "@/components/admin/form-controls";
import { updateSubmissionAction } from "@/server/admin/actions/inbox";
import { EMPTY_STATE } from "@/server/admin/actions/types";

const STATUSES = [
  ["NEW", "New"],
  ["REVIEWED", "Reviewed"],
  ["ACCEPTED", "Accepted"],
  ["REJECTED", "Not taken forward"],
] as const;

/** Status control shared by volunteer applications and feedback messages. */
export function SubmissionControls({
  id,
  kind,
  status,
  notes,
}: {
  id: string;
  kind: "application" | "feedback";
  status: string;
  notes?: string;
}) {
  const [state, formAction] = useActionState(updateSubmissionAction, EMPTY_STATE);

  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-end gap-3 border-t border-ink-300 pt-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="kind" value={kind} />

      <div>
        <label htmlFor={`status-${id}`} className="block text-sm font-medium text-ink-900">
          Status
        </label>
        <select
          id={`status-${id}`}
          name="status"
          defaultValue={status}
          className={`${inputClass} mt-1 w-auto min-w-48`}
        >
          {STATUSES.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      {kind === "application" && (
        <div className="min-w-64 flex-1">
          <label htmlFor={`notes-${id}`} className="block text-sm font-medium text-ink-900">
            Internal note
          </label>
          <input
            id={`notes-${id}`}
            name="notes"
            defaultValue={notes ?? ""}
            placeholder="Not shown to the applicant"
            className={`${inputClass} mt-1`}
          />
        </div>
      )}

      <SubmitButton variant="secondary" pendingLabel="Saving…">Save</SubmitButton>

      <span role="status" className="text-sm">
        {state.error && <span className="font-medium text-red-600">{state.error}</span>}
        {state.notice && <span className="font-medium text-success">{state.notice}</span>}
      </span>
    </form>
  );
}
