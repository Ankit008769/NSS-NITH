import { InlineText } from "@/components/content/inline-text";
import type { PageBlock } from "@/server/admin/page-blocks";

/**
 * Renders editable page content on the public site.
 *
 * The block set is closed (see server/admin/page-blocks.ts), so every branch
 * here produces markup the design system and the contrast gate already cover —
 * an editor cannot introduce an inline style or a skipped heading level.
 *
 * Body text runs through `InlineText`, which supports `**bold**` and
 * `[label](/path)` and nothing else. Headings deliberately do not: emphasis
 * inside a heading is noise, and a link inside one competes with the heading's
 * own role in navigation.
 */
export function PageBlocks({ blocks }: { blocks: PageBlock[] }) {
  if (blocks.length === 0) return null;

  return (
    <div className="measure space-y-4">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "heading":
            // h2/h3 only — the page title is the h1, and the schema will not
            // accept anything that would skip a level.
            return block.level === 2 ? (
              <h2 key={i} className="text-h3 mt-8 first:mt-0">
                {block.text}
              </h2>
            ) : (
              <h3 key={i} className="text-h4 mt-6 first:mt-0">
                {block.text}
              </h3>
            );

          case "paragraph":
            return (
              <p key={i} className="text-ink-700">
                <InlineText>{block.text}</InlineText>
              </p>
            );

          case "list":
            return block.ordered ? (
              <ol key={i} className="list-decimal space-y-1.5 pl-6 text-ink-700">
                {block.items.map((item, j) => (
                  <li key={j}>
                    <InlineText>{item}</InlineText>
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={i} className="list-disc space-y-1.5 pl-6 text-ink-700">
                {block.items.map((item, j) => (
                  <li key={j}>
                    <InlineText>{item}</InlineText>
                  </li>
                ))}
              </ul>
            );

          case "callout":
            return (
              <aside
                key={i}
                className={
                  block.tone === "warning"
                    ? "rounded-md border border-warning bg-gold-100 px-4 py-3 text-ink-900"
                    : "rounded-md border border-navy-300 bg-navy-50 px-4 py-3 text-navy-800"
                }
              >
                <InlineText>{block.text}</InlineText>
              </aside>
            );

          case "definitions":
            return (
              <dl key={i} className="space-y-3">
                {block.items.map((item, j) => (
                  <div key={j}>
                    <dt className="font-semibold text-ink-900">{item.term}</dt>
                    <dd className="text-ink-700">
                      <InlineText>{item.description}</InlineText>
                    </dd>
                  </div>
                ))}
              </dl>
            );
        }
      })}
    </div>
  );
}
