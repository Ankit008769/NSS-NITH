import "server-only";

/**
 * PDF validation for the reports library.
 *
 * Deliberately separate from the image pipeline: a PDF is not re-encoded, so it
 * cannot be sanitised the way `sharp` sanitises an image. That makes what we
 * accept, and what we then claim about it, the only line of defence.
 */

export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024;

/** `%PDF-` — the only signature accepted. */
const PDF_MAGIC = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d]);

export function isPdf(buffer: Buffer): boolean {
  return buffer.subarray(0, PDF_MAGIC.length).equals(PDF_MAGIC);
}

/**
 * Counts pages by scanning for page objects.
 *
 * This is a heuristic, not a parser: it is defeated by object streams and by
 * linearised files, so it returns `null` rather than a number it cannot stand
 * behind. The admin form lets the count be typed in, and a wrong number on a
 * public reports page is worse than no number.
 */
export function guessPageCount(buffer: Buffer): number | null {
  const text = buffer.toString("latin1");

  const countMatch = text.match(/\/Type\s*\/Pages[^>]*?\/Count\s+(\d+)/);
  if (countMatch?.[1]) {
    const n = Number(countMatch[1]);
    if (Number.isInteger(n) && n > 0 && n < 10_000) return n;
  }

  const pageObjects = text.match(/\/Type\s*\/Page[^s]/g)?.length ?? 0;
  return pageObjects > 0 && pageObjects < 10_000 ? pageObjects : null;
}
