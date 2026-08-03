"use client";

import { useActionState, useRef, useState } from "react";

import {
  Field,
  FormError,
  FormNotice,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import { saveDocumentAction } from "@/server/admin/actions/documents";
import { EMPTY_STATE } from "@/server/admin/actions/types";

const CATEGORIES = [
  ["ANNUAL_REPORT", "Annual report"],
  ["CAMP_REPORT", "Camp report"],
  ["CIRCULAR", "Circular"],
  ["FORM", "Form"],
  ["CONSTITUTION", "Constitution"],
  ["MAGAZINE", "Magazine"],
  ["OTHER", "Other"],
] as const;

export type DocumentFormValues = {
  id?: string;
  title: string;
  category: string;
  year: string;
  fileUrl: string;
  bytes: string;
  pages: string;
  status: string;
};

const readableSize = (bytes: string): string => {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "";
  return n < 1024 * 1024
    ? `${Math.round(n / 1024)} KB`
    : `${(n / 1024 / 1024).toFixed(1)} MB`;
};

export function DocumentForm({ initial }: { initial: DocumentFormValues }) {
  const [state, formAction] = useActionState(saveDocumentAction, EMPTY_STATE);
  const fileRef = useRef<HTMLInputElement>(null);

  const [fileUrl, setFileUrl] = useState(initial.fileUrl);
  const [bytes, setBytes] = useState(initial.bytes);
  const [pages, setPages] = useState(initial.pages);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function upload() {
    const file = fileRef.current?.files?.[0];
    setUploadError(null);
    if (!file) {
      setUploadError("Choose a PDF first.");
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/nssadmin/api/documents", { method: "POST", body });
      const json: unknown = await res.json().catch(() => ({}));

      if (!res.ok) {
        setUploadError(
          typeof json === "object" && json && "error" in json
            ? String((json as { error: unknown }).error)
            : "Upload failed.",
        );
        return;
      }

      const result = json as { fileUrl: string; bytes: number; pages: number | null };
      setFileUrl(result.fileUrl);
      setBytes(String(result.bytes));
      // The page count is a heuristic (see lib/media/documents.ts) — it fills the
      // box as a suggestion the editor can correct, never silently.
      if (result.pages) setPages(String(result.pages));
    } catch {
      setUploadError("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} noValidate className="max-w-3xl">
      <FormError>{state.error}</FormError>
      <FormNotice>{state.notice}</FormNotice>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="fileUrl" value={fileUrl} />
      <input type="hidden" name="bytes" value={bytes} />

      <Field label="Title" name="title" required>
        <input
          id="title"
          name="title"
          defaultValue={initial.title}
          required
          className={inputClass}
        />
      </Field>

      <fieldset className="mb-5 rounded-md border border-ink-300 p-4">
        <legend className="px-1 text-sm font-semibold text-ink-900">PDF file</legend>

        {fileUrl ? (
          <p className="text-sm text-ink-700">
            Attached{bytes && ` · ${readableSize(bytes)}`} —{" "}
            <a
              href={fileUrl}
              className="font-semibold text-navy-600 underline"
              target="_blank"
              rel="noreferrer"
            >
              download to check
            </a>
          </p>
        ) : (
          <p className="text-sm text-ink-500">Nothing attached yet.</p>
        )}

        <label htmlFor="file" className="mt-3 block text-sm font-medium text-ink-900">
          {fileUrl ? "Replace the PDF" : "Choose a PDF"}
        </label>
        <input
          id="file"
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="mt-1 w-full text-sm"
        />

        <button
          type="button"
          onClick={() => void upload()}
          disabled={uploading}
          className="mt-3 inline-flex min-h-11 items-center rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100 disabled:opacity-60"
        >
          {uploading ? "Uploading…" : "Upload"}
        </button>

        <p role="status" className="mt-1.5 min-h-5 text-sm">
          {uploadError && <span className="font-medium text-red-600">{uploadError}</span>}
        </p>
      </fieldset>

      <div className="grid gap-x-5 sm:grid-cols-2">
        <Field label="Category" name="category" required>
          <select
            id="category"
            name="category"
            defaultValue={initial.category}
            className={inputClass}
          >
            {CATEGORIES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Year" name="year" hint="The year the report covers.">
          <input
            id="year"
            name="year"
            type="number"
            min={1969}
            max={2100}
            defaultValue={initial.year}
            className={inputClass}
          />
        </Field>

        <Field
          label="Pages"
          name="pages"
          hint="Filled in automatically where possible — correct it if it looks wrong."
        >
          <input
            id="pages"
            name="pages"
            type="number"
            min={1}
            value={pages}
            onChange={(e) => setPages(e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Status" name="status" required>
          <select
            id="status"
            name="status"
            defaultValue={initial.status}
            className={inputClass}
          >
            <option value="DRAFT">Draft — not on the site</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
      </div>

      <SubmitButton pendingLabel="Saving…">
        {initial.id ? "Save changes" : "Add document"}
      </SubmitButton>
    </form>
  );
}
