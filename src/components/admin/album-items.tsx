"use client";

import { useRouter } from "next/navigation";
import { useActionState, useRef, useState } from "react";

import { inputClass, SubmitButton } from "@/components/admin/form-controls";
import {
  removeAlbumItemAction,
  reorderAlbumItemAction,
  setAlbumCoverAction,
  updateAlbumItemAction,
} from "@/server/admin/actions/albums";
import { EMPTY_STATE } from "@/server/admin/actions/types";

export type AlbumItemView = {
  itemId: string;
  mediaId: string;
  url: string | null;
  alt: string;
  caption: string;
  order: number;
  isCover: boolean;
};

/**
 * Photograph management for one album.
 *
 * Ordering is up/down buttons rather than drag-and-drop. Drag ordering is a
 * well-known accessibility trap — it is unusable by keyboard and by screen
 * reader unless a full alternative is built alongside it, and buttons are that
 * alternative without the drag layer on top.
 */
export function AlbumItems({
  albumId,
  items,
}: {
  albumId: string;
  items: AlbumItemView[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload() {
    const files = fileRef.current?.files;
    setError(null);

    if (!alt.trim()) {
      setError("Describe the photograph before uploading it.");
      return;
    }
    if (!files || files.length === 0) {
      setError("Choose an image.");
      return;
    }

    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.set("file", file);
        body.set("alt", alt.trim());
        body.set("albumId", albumId);

        const res = await fetch("/nssadmin/api/media", { method: "POST", body });
        if (!res.ok) {
          const json: unknown = await res.json().catch(() => ({}));
          setError(
            typeof json === "object" && json && "error" in json
              ? String((json as { error: unknown }).error)
              : "Upload failed.",
          );
          return;
        }
      }
      setAlt("");
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8">
      <h2 className="text-h4">Photographs</h2>

      <div className="mt-3 rounded-md border border-ink-300 bg-paper p-4">
        <label htmlFor="album-alt" className="block text-sm font-medium text-ink-900">
          Description for the photograph(s) (required)
        </label>
        <p className="text-sm text-ink-500">
          Used as the alt text. If you select several files they all get this
          description — edit each one below afterwards.
        </p>
        <input
          id="album-alt"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          className={`${inputClass} mt-1.5`}
        />

        <label htmlFor="album-files" className="mt-3 block text-sm font-medium text-ink-900">
          Choose images
        </label>
        <input
          id="album-files"
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,image/tiff"
          className="mt-1 w-full text-sm"
        />

        <button
          type="button"
          onClick={() => void upload()}
          disabled={busy}
          className="mt-3 inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700 disabled:opacity-60"
        >
          {busy ? "Uploading…" : "Add to album"}
        </button>

        <p role="status" className="mt-1.5 min-h-5 text-sm">
          {error && <span className="font-medium text-red-600">{error}</span>}
        </p>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
          No photographs in this album yet.
        </p>
      ) : (
        <ol className="mt-4 space-y-4">
          {items.map((item, index) => (
            <li key={item.itemId} className="rounded-md border border-ink-300 bg-paper p-4">
              <div className="flex flex-wrap gap-4">
                {item.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.alt}
                    className="h-28 w-40 shrink-0 rounded-md border border-ink-300 object-cover"
                  />
                ) : (
                  <div className="flex h-28 w-40 shrink-0 items-center justify-center rounded-md border border-dashed border-ink-300 bg-ink-100 text-xs text-ink-500">
                    No file
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <ItemFields item={item} />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-ink-300 pt-3">
                <form action={reorderAlbumItemAction}>
                  <input type="hidden" name="itemId" value={item.itemId} />
                  <input type="hidden" name="direction" value="up" />
                  <button
                    type="submit"
                    disabled={index === 0}
                    className="min-h-11 rounded-md border border-ink-300 px-3 text-sm font-semibold disabled:opacity-40"
                  >
                    Move up
                    <span className="sr-only"> — {item.alt}</span>
                  </button>
                </form>

                <form action={reorderAlbumItemAction}>
                  <input type="hidden" name="itemId" value={item.itemId} />
                  <input type="hidden" name="direction" value="down" />
                  <button
                    type="submit"
                    disabled={index === items.length - 1}
                    className="min-h-11 rounded-md border border-ink-300 px-3 text-sm font-semibold disabled:opacity-40"
                  >
                    Move down
                    <span className="sr-only"> — {item.alt}</span>
                  </button>
                </form>

                {item.isCover ? (
                  <span className="rounded-full border border-success px-2.5 py-0.5 text-xs font-semibold text-success">
                    Album cover
                  </span>
                ) : (
                  <form action={setAlbumCoverAction}>
                    <input type="hidden" name="albumId" value={albumId} />
                    <input type="hidden" name="mediaId" value={item.mediaId} />
                    <button
                      type="submit"
                      className="min-h-11 rounded-md border border-ink-300 px-3 text-sm font-semibold"
                    >
                      Use as cover
                    </button>
                  </form>
                )}

                <form action={removeAlbumItemAction} className="ml-auto">
                  <input type="hidden" name="itemId" value={item.itemId} />
                  <button
                    type="submit"
                    className="min-h-11 rounded-md border border-red-600 px-3 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    Remove from album
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Separate component so each row gets its own action state. */
function ItemFields({ item }: { item: AlbumItemView }) {
  const [state, formAction] = useActionState(updateAlbumItemAction, EMPTY_STATE);

  return (
    <form action={formAction}>
      <input type="hidden" name="itemId" value={item.itemId} />

      <label
        htmlFor={`alt-${item.itemId}`}
        className="block text-sm font-medium text-ink-900"
      >
        Description (required)
      </label>
      <input
        id={`alt-${item.itemId}`}
        name="alt"
        defaultValue={item.alt}
        className={`${inputClass} mt-1`}
      />

      <label
        htmlFor={`caption-${item.itemId}`}
        className="mt-2 block text-sm font-medium text-ink-900"
      >
        Caption <span className="font-normal text-ink-500">(shown under the photo)</span>
      </label>
      <input
        id={`caption-${item.itemId}`}
        name="caption"
        defaultValue={item.caption}
        className={`${inputClass} mt-1`}
      />

      <div className="mt-2 flex items-center gap-3">
        <SubmitButton variant="secondary" pendingLabel="Saving…">
          Save
        </SubmitButton>
        <span role="status" className="text-sm">
          {state.error && <span className="font-medium text-red-600">{state.error}</span>}
          {state.notice && <span className="font-medium text-success">{state.notice}</span>}
        </span>
      </div>
    </form>
  );
}
