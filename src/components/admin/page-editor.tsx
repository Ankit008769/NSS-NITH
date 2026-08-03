"use client";

import { useActionState, useState } from "react";

import {
  Field,
  FormError,
  FormNotice,
  inputClass,
  SubmitButton,
} from "@/components/admin/form-controls";
import { savePageAction } from "@/server/admin/actions/pages";
import { EMPTY_STATE } from "@/server/admin/actions/types";
import {
  BLOCK_LABELS,
  emptyBlock,
  type BlockType,
  type PageBlock,
} from "@/server/admin/page-blocks";
import { slugify } from "@/lib/slug";

const TYPES = Object.keys(BLOCK_LABELS) as BlockType[];

/**
 * Block editor for statutory and About pages.
 *
 * Blocks are held in React state and submitted as one JSON field; the action
 * re-validates them. Ordering is buttons rather than drag — the same
 * accessibility reasoning as the album editor.
 */
export function PageEditor({
  initial,
}: {
  initial: {
    id?: string;
    slug: string;
    title: string;
    seoTitle: string;
    seoDescription: string;
    status: string;
    isSystem: boolean;
    isDraft: boolean;
    blocks: PageBlock[];
  };
}) {
  const [state, formAction] = useActionState(savePageAction, EMPTY_STATE);
  const [blocks, setBlocks] = useState<PageBlock[]>(initial.blocks);
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const slugEditable = !initial.isSystem && initial.isDraft;
  const effectiveSlug = slugTouched ? slug : slugify(title);

  const update = (index: number, next: PageBlock) =>
    setBlocks((b) => b.map((x, i) => (i === index ? next : x)));
  const remove = (index: number) => setBlocks((b) => b.filter((_, i) => i !== index));
  const move = (index: number, delta: number) =>
    setBlocks((b) => {
      const to = index + delta;
      if (to < 0 || to >= b.length) return b;
      const copy = [...b];
      const [item] = copy.splice(index, 1);
      copy.splice(to, 0, item!);
      return copy;
    });

  return (
    <form action={formAction} noValidate className="max-w-3xl">
      <FormError>{state.error}</FormError>
      <FormNotice>{state.notice}</FormNotice>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="blocks" value={JSON.stringify(blocks)} />

      <Field label="Page title" name="title" required>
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
          initial.isSystem
            ? `Fixed at /${initial.slug}. This page is required, and its address is referenced from the footer and from compliance checklists.`
            : slugEditable
              ? `The page will live at /${effectiveSlug || "…"}.`
              : `Fixed at /${initial.slug} — already published.`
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
          readOnly={!slugEditable}
          aria-readonly={!slugEditable}
          className={`${inputClass} ${slugEditable ? "" : "bg-ink-100 text-ink-500"}`}
        />
      </Field>

      <section className="mb-6">
        <h2 className="text-h4">Content</h2>
        <p className="mt-1 mb-3 text-sm text-ink-700">
          Built from blocks rather than a free text box, so headings stay in order
          and the text always meets the contrast rules.
        </p>

        {blocks.length === 0 && (
          <p className="rounded-md border border-dashed border-ink-300 bg-paper px-4 py-6 text-center text-sm text-ink-500">
            No content yet. Add a block below.
          </p>
        )}

        <ol className="space-y-3">
          {blocks.map((block, i) => (
            <li key={i} className="rounded-md border border-ink-300 bg-paper p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink-900">
                  {BLOCK_LABELS[block.type]}
                </span>
                <div className="ml-auto flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    className="min-h-11 rounded-md border border-ink-300 px-3 text-sm font-semibold disabled:opacity-40"
                  >
                    Up<span className="sr-only"> — move {BLOCK_LABELS[block.type]} earlier</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === blocks.length - 1}
                    className="min-h-11 rounded-md border border-ink-300 px-3 text-sm font-semibold disabled:opacity-40"
                  >
                    Down<span className="sr-only"> — move {BLOCK_LABELS[block.type]} later</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="min-h-11 rounded-md border border-red-600 px-3 text-sm font-semibold text-red-700 hover:bg-red-100"
                  >
                    Remove<span className="sr-only"> {BLOCK_LABELS[block.type]}</span>
                  </button>
                </div>
              </div>

              <BlockFields block={block} index={i} onChange={(b) => update(i, b)} />
            </li>
          ))}
        </ol>

        <div className="mt-3 flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setBlocks((b) => [...b, emptyBlock(t)])}
              className="min-h-11 rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold text-ink-900 hover:bg-ink-100"
            >
              + {BLOCK_LABELS[t]}
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-x-5 sm:grid-cols-2">
        <Field label="Search engine title" name="seoTitle" hint="Optional. Defaults to the page title.">
          <input id="seoTitle" name="seoTitle" defaultValue={initial.seoTitle} className={inputClass} />
        </Field>

        <Field label="Status" name="status" required>
          <select
            id="status"
            name="status"
            defaultValue={initial.status}
            disabled={initial.isSystem}
            className={`${inputClass} ${initial.isSystem ? "bg-ink-100 text-ink-500" : ""}`}
          >
            <option value="DRAFT">Draft — not on the site</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
      </div>

      {initial.isSystem && (
        <>
          {/* Disabled controls submit nothing, so the value is carried explicitly. */}
          <input type="hidden" name="status" value="PUBLISHED" />
          <p className="mb-4 rounded-md border border-navy-300 bg-navy-50 px-4 py-3 text-sm text-navy-800">
            This is a required page. Its text can be edited, but it cannot be
            unpublished, renamed or deleted.
          </p>
        </>
      )}

      <Field label="Search engine description" name="seoDescription">
        <textarea
          id="seoDescription"
          name="seoDescription"
          defaultValue={initial.seoDescription}
          rows={2}
          className={`${inputClass} min-h-20 py-2`}
        />
      </Field>

      <SubmitButton pendingLabel="Saving…">
        {initial.id ? "Save changes" : "Create page"}
      </SubmitButton>
    </form>
  );
}

function BlockFields({
  block,
  index,
  onChange,
}: {
  block: PageBlock;
  index: number;
  onChange: (b: PageBlock) => void;
}) {
  const id = (name: string) => `block-${index}-${name}`;

  switch (block.type) {
    case "heading":
      return (
        <div className="flex flex-wrap gap-3">
          <div>
            <label htmlFor={id("level")} className="block text-sm font-medium text-ink-900">
              Level
            </label>
            <select
              id={id("level")}
              value={block.level}
              onChange={(e) =>
                onChange({ ...block, level: Number(e.target.value) === 3 ? 3 : 2 })
              }
              className={`${inputClass} mt-1 w-auto`}
            >
              <option value={2}>Section heading</option>
              <option value={3}>Sub-heading</option>
            </select>
          </div>
          <div className="min-w-64 flex-1">
            <label htmlFor={id("text")} className="block text-sm font-medium text-ink-900">
              Text
            </label>
            <input
              id={id("text")}
              value={block.text}
              onChange={(e) => onChange({ ...block, text: e.target.value })}
              className={`${inputClass} mt-1`}
            />
          </div>
        </div>
      );

    case "paragraph":
      return (
        <>
          <label htmlFor={id("text")} className="block text-sm font-medium text-ink-900">
            Text
          </label>
          <textarea
            id={id("text")}
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            rows={4}
            className={`${inputClass} mt-1 min-h-24 py-2`}
          />
        </>
      );

    case "list":
      return (
        <>
          <label className="flex min-h-11 items-center gap-2 text-sm text-ink-900">
            <input
              type="checkbox"
              checked={block.ordered}
              onChange={(e) => onChange({ ...block, ordered: e.target.checked })}
              className="h-5 w-5"
            />
            Numbered list
          </label>
          <label htmlFor={id("items")} className="mt-2 block text-sm font-medium text-ink-900">
            Items — one per line
          </label>
          <textarea
            id={id("items")}
            value={block.items.join("\n")}
            onChange={(e) => onChange({ ...block, items: e.target.value.split("\n") })}
            rows={5}
            className={`${inputClass} mt-1 min-h-28 py-2`}
          />
        </>
      );

    case "callout":
      return (
        <>
          <div>
            <label htmlFor={id("tone")} className="block text-sm font-medium text-ink-900">
              Kind
            </label>
            <select
              id={id("tone")}
              value={block.tone}
              onChange={(e) =>
                onChange({ ...block, tone: e.target.value === "warning" ? "warning" : "info" })
              }
              className={`${inputClass} mt-1 w-auto`}
            >
              <option value="info">Information</option>
              <option value="warning">Important</option>
            </select>
          </div>
          <label htmlFor={id("text")} className="mt-2 block text-sm font-medium text-ink-900">
            Text
          </label>
          <textarea
            id={id("text")}
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            rows={3}
            className={`${inputClass} mt-1 min-h-20 py-2`}
          />
        </>
      );

    case "definitions":
      return (
        <>
          <label htmlFor={id("items")} className="block text-sm font-medium text-ink-900">
            One per line, as <code>Term | Description</code>
          </label>
          <textarea
            id={id("items")}
            value={block.items.map((i) => `${i.term} | ${i.description}`).join("\n")}
            onChange={(e) =>
              onChange({
                ...block,
                items: e.target.value.split("\n").map((line) => {
                  const [term = "", ...rest] = line.split("|");
                  return { term: term.trim(), description: rest.join("|").trim() };
                }),
              })
            }
            rows={5}
            className={`${inputClass} mt-1 min-h-28 py-2`}
          />
        </>
      );
  }
}
