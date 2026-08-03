import { z } from "zod";

/**
 * The block vocabulary for editable pages (doc 03 §3).
 *
 * Deliberately a small, closed set rather than free HTML. An editor pasting
 * formatted text out of Word is the normal way a government site acquires
 * inline styles, broken heading order and unreadable colour contrast — none of
 * which a rich-text box can prevent. Blocks constrain the output to things the
 * design system can render accessibly.
 *
 * `Page.blocks` is a JSON column, so this schema is the only thing standing
 * between the editor and whatever ends up in the database. It is parsed on the
 * way in *and* on the way out.
 */

const headingBlock = z.object({
  type: z.literal("heading"),
  /** h2 and h3 only: h1 is the page title, and skipping levels breaks navigation. */
  level: z.union([z.literal(2), z.literal(3)]),
  text: z.string().trim().min(1).max(200),
});

const paragraphBlock = z.object({
  type: z.literal("paragraph"),
  text: z.string().trim().min(1).max(5000),
});

const listBlock = z.object({
  type: z.literal("list"),
  ordered: z.boolean(),
  items: z.array(z.string().trim().min(1).max(500)).min(1).max(50),
});

const calloutBlock = z.object({
  type: z.literal("callout"),
  tone: z.enum(["info", "warning"]),
  text: z.string().trim().min(1).max(1000),
});

const definitionsBlock = z.object({
  type: z.literal("definitions"),
  items: z
    .array(
      z.object({
        term: z.string().trim().min(1).max(200),
        description: z.string().trim().min(1).max(1000),
      }),
    )
    .min(1)
    .max(50),
});

export const pageBlockSchema = z.discriminatedUnion("type", [
  headingBlock,
  paragraphBlock,
  listBlock,
  calloutBlock,
  definitionsBlock,
]);

export const pageBlocksSchema = z.array(pageBlockSchema).max(200);

export type PageBlock = z.infer<typeof pageBlockSchema>;
export type BlockType = PageBlock["type"];

export const BLOCK_LABELS: Record<BlockType, string> = {
  heading: "Heading",
  paragraph: "Paragraph",
  list: "List",
  callout: "Callout",
  definitions: "Term and description",
};

/** A sensible empty block, used when one is added in the editor. */
export function emptyBlock(type: BlockType): PageBlock {
  switch (type) {
    case "heading":
      return { type: "heading", level: 2, text: "" };
    case "paragraph":
      return { type: "paragraph", text: "" };
    case "list":
      return { type: "list", ordered: false, items: [""] };
    case "callout":
      return { type: "callout", tone: "info", text: "" };
    case "definitions":
      return { type: "definitions", items: [{ term: "", description: "" }] };
  }
}

/**
 * Reads blocks out of the database.
 *
 * Returns an empty array rather than throwing when the stored JSON does not
 * match — a page whose content is malformed should render as an empty page that
 * an editor can fix, not as a 500 on a public statutory URL.
 */
export function readBlocks(raw: unknown): PageBlock[] {
  const result = pageBlocksSchema.safeParse(raw ?? []);
  if (result.success) return result.data;
  console.error("[pages] stored blocks failed validation, rendering empty");
  return [];
}
