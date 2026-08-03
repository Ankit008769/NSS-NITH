"use client";

import { useRouter } from "next/navigation";
import { useActionState, useRef, useState } from "react";

import { SubmitButton } from "@/components/admin/form-controls";
import {
  deleteMediaAction,
  emptyMediaSlotAction,
} from "@/server/admin/actions/media";
import { EMPTY_STATE } from "@/server/admin/actions/types";

/**
 * Fills one media slot.
 *
 * The alt text is edited alongside the file and sent with it, because the upload
 * endpoint refuses a file without one. Making them a single step is what stops
 * "I'll write the description later" from becoming a permanently inaccessible
 * image.
 */
export function MediaUploader({
  mediaId,
  alt,
  url,
  width,
  height,
  canDelete = false,
}: {
  mediaId: string;
  alt: string;
  url: string | null;
  width: number | null;
  height: number | null;
  canDelete?: boolean;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [altText, setAltText] = useState(alt);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [deleteState, deleteAction] = useActionState(deleteMediaAction, EMPTY_STATE);
  const [emptyState, emptyAction] = useActionState(emptyMediaSlotAction, EMPTY_STATE);

  async function upload() {
    const file = fileRef.current?.files?.[0];
    setError(null);
    setDone(false);

    if (!altText.trim()) {
      setError("Describe the photograph first.");
      return;
    }
    if (!file) {
      setError("Choose an image file.");
      return;
    }

    setBusy(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("alt", altText.trim());
      body.set("mediaId", mediaId);

      const res = await fetch("/nssadmin/api/media", { method: "POST", body });
      const json: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message =
          typeof json === "object" && json && "error" in json
            ? String((json as { error: unknown }).error)
            : "Upload failed.";
        setError(message);
        return;
      }
      setDone(true);
      router.refresh();
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {url ? (
        // Deliberately a plain <img>: these are served from our own route handler
        // at an already-optimised size, so next/image would add a second
        // optimisation pass over an AVIF we just produced.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={altText}
          width={width ?? undefined}
          height={height ?? undefined}
          className="aspect-video w-full rounded-md border border-ink-300 object-cover"
        />
      ) : (
        <div className="flex aspect-video w-full items-center justify-center rounded-md border border-dashed border-ink-300 bg-ink-100 p-3 text-center text-xs text-ink-500">
          No photograph yet
        </div>
      )}

      <label
        htmlFor={`alt-${mediaId}`}
        className="mt-3 block text-sm font-medium text-ink-900"
      >
        Description (required)
      </label>
      <input
        id={`alt-${mediaId}`}
        value={altText}
        onChange={(e) => setAltText(e.target.value)}
        className="mt-1 min-h-11 w-full rounded-md border border-ink-300 bg-paper px-3 text-sm"
      />

      <label htmlFor={`file-${mediaId}`} className="mt-3 block text-sm font-medium text-ink-900">
        {url ? "Replace photograph" : "Upload photograph"}
      </label>
      <input
        id={`file-${mediaId}`}
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/tiff"
        className="mt-1 w-full text-sm"
      />

      <button
        type="button"
        onClick={() => void upload()}
        disabled={busy}
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100 disabled:opacity-60"
      >
        {busy ? "Uploading…" : "Save"}
      </button>

      <p role="status" className="mt-1.5 min-h-5 text-xs">
        {error && <span className="font-medium text-red-600">{error}</span>}
        {done && <span className="font-medium text-success">Saved.</span>}
      </p>

      {canDelete && (
        <div className="mt-3 border-t border-ink-300 pt-3">
          <div className="flex flex-wrap gap-2">
            {url && (
              <form action={emptyAction}>
                <input type="hidden" name="id" value={mediaId} />
                <SubmitButton variant="secondary" pendingLabel="Removing…">
                  Empty this slot
                </SubmitButton>
              </form>
            )}
            <form action={deleteAction}>
              <input type="hidden" name="id" value={mediaId} />
              <SubmitButton variant="danger" pendingLabel="Deleting…">
                Delete
              </SubmitButton>
            </form>
          </div>

          {/*
            The refusal explains which pages are still using the image, so the
            editor knows what to fix — a bare "cannot delete" would just be a
            dead end.
          */}
          <p role="alert" className="mt-2 text-xs">
            {deleteState.error && (
              <span className="font-medium text-red-600">{deleteState.error}</span>
            )}
            {emptyState.error && (
              <span className="font-medium text-red-600">{emptyState.error}</span>
            )}
            {(deleteState.notice ?? emptyState.notice) && (
              <span className="font-medium text-success">
                {deleteState.notice ?? emptyState.notice}
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
