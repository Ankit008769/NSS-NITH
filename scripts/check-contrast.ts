/**
 * Colour-contrast gate.
 *
 * The palette in src/app/globals.css encodes accessibility decisions that are easy to
 * undo by accident — someone "fixes" the red to match the NSS badge exactly and
 * silently breaks AA for every notice title. This script parses the real CSS (not a
 * duplicated copy of the values) and asserts the contrast table in
 * docs/01-RESEARCH-AND-DESIGN-SYSTEM.md §4.
 *
 * Run: pnpm check:contrast
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const cssPath = resolve(here, "../src/app/globals.css");

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb {
  const h = hex.trim().replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG 2.1 relative luminance. */
function luminance([r, g, b]: Rgb): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string): number {
  const la = luminance(parseHex(a));
  const lb = luminance(parseHex(b));
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Read the `:root` block only — the high-contrast override deliberately collapses
 * everything to black/white and would otherwise pass trivially.
 */
function readRootTokens(): Map<string, string> {
  const css = readFileSync(cssPath, "utf8");
  const rootStart = css.indexOf(":root {");
  if (rootStart === -1) throw new Error("Could not find the :root block in globals.css");
  const rootEnd = css.indexOf("\n}", rootStart);
  const block = css.slice(rootStart, rootEnd);

  const tokens = new Map<string, string>();
  for (const match of block.matchAll(/(--palette-[\w-]+):\s*(#[0-9a-fA-F]{3,8})/g)) {
    const [, name, value] = match;
    if (name && value) tokens.set(name, value);
  }
  return tokens;
}

type Requirement = {
  fg: string;
  bg: string;
  min: number;
  note: string;
};

/** The contract from doc 01 §4. `min` is the WCAG threshold the pair must clear. */
const REQUIREMENTS: Requirement[] = [
  // Body and heading text — AA normal text needs 4.5:1
  { fg: "--palette-ink-700", bg: "--palette-paper", min: 4.5, note: "body text on white" },
  {
    fg: "--palette-ink-900",
    bg: "--palette-paper",
    min: 4.5,
    note: "headings on white",
  },
  {
    fg: "--palette-ink-700",
    bg: "--palette-ink-050",
    min: 4.5,
    note: "body text on page tint",
  },
  {
    fg: "--palette-ink-500",
    bg: "--palette-paper",
    min: 4.5,
    note: "muted metadata on white",
  },
  {
    fg: "--palette-navy-600",
    bg: "--palette-paper",
    min: 4.5,
    note: "links / primary text on white",
  },
  {
    fg: "--palette-red-600",
    bg: "--palette-paper",
    min: 4.5,
    note: "text-safe red on white",
  },
  {
    fg: "--palette-navy-600",
    bg: "--palette-navy-050",
    min: 4.5,
    note: "links on navy tint",
  },
  {
    fg: "--palette-navy-600",
    bg: "--palette-ink-100",
    min: 4.5,
    note: "links on subtle surface",
  },

  // Reversed — white text on brand fills
  {
    fg: "--palette-paper",
    bg: "--palette-navy-600",
    min: 4.5,
    note: "white on primary button",
  },
  {
    fg: "--palette-paper",
    bg: "--palette-navy-900",
    min: 4.5,
    note: "white on footer",
  },
  {
    fg: "--palette-paper",
    bg: "--palette-maroon-600",
    min: 4.5,
    note: "white on affiliation bar",
  },
  {
    fg: "--palette-paper",
    bg: "--palette-red-600",
    min: 4.5,
    note: "white on danger fill",
  },
  {
    fg: "--palette-paper",
    bg: "--palette-success",
    min: 4.5,
    note: "white on success fill",
  },
  {
    fg: "--palette-paper",
    bg: "--palette-warning",
    min: 4.5,
    note: "white on warning fill",
  },

  // Large text / badges — AA large needs 3:1
  {
    fg: "--palette-paper",
    bg: "--palette-red-500",
    min: 3,
    note: "NEW badge text (bold, >=18.66px only)",
  },

  // Non-text contrast (borders, focus indicators) — WCAG 1.4.11 needs 3:1
  {
    fg: "--palette-navy-600",
    bg: "--palette-paper",
    min: 3,
    note: "focus ring against white",
  },
];

/**
 * Tokens that must NEVER be used as text on white. Asserting the ceiling stops
 * someone from "helpfully" darkening them and then using them as text — if these
 * ever pass 4.5:1, the usage doctrine in doc 01 needs rewriting too.
 */
const FORBIDDEN_AS_TEXT: { token: string; note: string }[] = [
  { token: "--palette-red-500", note: "brand accent red — fills and >=24px icons only" },
  { token: "--palette-gold-500", note: "institute gold — decorative rules only" },
];

function main(): void {
  const tokens = readRootTokens();
  const resolveToken = (name: string): string => {
    const value = tokens.get(name);
    if (!value) throw new Error(`Token ${name} not found in globals.css :root`);
    return value;
  };

  const failures: string[] = [];
  const lines: string[] = [];

  for (const req of REQUIREMENTS) {
    const ratio = contrast(resolveToken(req.fg), resolveToken(req.bg));
    const ok = ratio >= req.min;
    if (!ok) {
      failures.push(
        `${req.note}: ${req.fg} on ${req.bg} = ${ratio.toFixed(2)}:1, needs ${req.min}:1`,
      );
    }
    lines.push(
      `  ${ok ? "PASS" : "FAIL"}  ${ratio.toFixed(2).padStart(5)}:1  (min ${req.min})  ${req.note}`,
    );
  }

  for (const { token, note } of FORBIDDEN_AS_TEXT) {
    const ratio = contrast(resolveToken(token), resolveToken("--palette-paper"));
    const stillUnsafe = ratio < 4.5;
    if (!stillUnsafe) {
      failures.push(
        `${token} now reaches ${ratio.toFixed(2)}:1 on white. It is documented as ` +
          `"${note}". Either revert the value or update docs/01 §4 and this script together.`,
      );
    }
    lines.push(
      `  ${stillUnsafe ? "PASS" : "FAIL"}  ${ratio.toFixed(2).padStart(5)}:1  (ceiling)  ${token} must stay non-text — ${note}`,
    );
  }

  console.log("\nColour contrast — WCAG 2.1 AA (docs/01 §4)\n");
  console.log(lines.join("\n"));

  if (failures.length > 0) {
    console.error(`\n${failures.length} contrast failure(s):\n`);
    for (const f of failures) console.error(`  - ${f}`);
    console.error("");
    process.exit(1);
  }

  console.log(`\nAll ${REQUIREMENTS.length + FORBIDDEN_AS_TEXT.length} checks passed.\n`);
}

main();
