import Link from "next/link";

/**
 * A deliberately tiny inline formatting subset for editable page text:
 * `**bold**` and `[label](/path)`. Nothing else.
 *
 * Why this exists: the statutory pages genuinely need emphasis and links — the
 * disclaimer points at the feedback form, the accessibility statement bolds each
 * feature name. Converting them to plain text would have quietly degraded them.
 *
 * Why not rich text or Markdown: this parser only ever emits `<strong>` and a
 * link, and link targets are checked against an allow-list below. There is no
 * path from editor input to arbitrary HTML, so an editor — or anyone who reaches
 * the database — cannot inject markup or a `javascript:` URL into a public page.
 */

type Token =
  | { kind: "text"; value: string }
  | { kind: "bold"; value: string }
  | { kind: "link"; value: string; href: string };

/**
 * Internal paths, https, mailto and tel only. Anything else — `javascript:`,
 * `data:`, protocol-relative `//evil` — is rendered as plain text rather than
 * silently dropped, so a mistake is visible to the editor.
 */
function safeHref(href: string): string | null {
  const h = href.trim();
  if (h.startsWith("//")) return null;
  if (h.startsWith("/")) return h;
  if (/^https:\/\/[^\s]+$/i.test(h)) return h;
  if (/^mailto:[^\s]+$/i.test(h)) return h;
  if (/^tel:[+\d\s-]+$/i.test(h)) return h;
  return null;
}

const PATTERN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function tokenise(input: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;

  for (const match of input.matchAll(PATTERN)) {
    const index = match.index;
    if (index > last) {
      tokens.push({ kind: "text", value: input.slice(last, index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ kind: "bold", value: match[1] });
    } else if (match[2] !== undefined && match[3] !== undefined) {
      const href = safeHref(match[3]);
      tokens.push(
        href
          ? { kind: "link", value: match[2], href }
          : // Unsafe target: show the author's text so the mistake is obvious.
            { kind: "text", value: `${match[2]} (${match[3]})` },
      );
    }
    last = index + match[0].length;
  }

  if (last < input.length) tokens.push({ kind: "text", value: input.slice(last) });
  return tokens;
}

export function InlineText({ children }: { children: string }) {
  const tokens = tokenise(children);

  return (
    <>
      {tokens.map((token, i) => {
        if (token.kind === "bold") return <strong key={i}>{token.value}</strong>;
        if (token.kind === "link") {
          return token.href.startsWith("/") ? (
            <Link key={i} href={token.href} className="text-navy-600 underline hover:no-underline">
              {token.value}
            </Link>
          ) : (
            <a
              key={i}
              href={token.href}
              className="text-navy-600 underline hover:no-underline"
              {...(token.href.startsWith("https://")
                ? { rel: "noreferrer", target: "_blank" }
                : {})}
            >
              {token.value}
            </a>
          );
        }
        return <span key={i}>{token.value}</span>;
      })}
    </>
  );
}
