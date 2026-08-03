/**
 * URL slugs.
 *
 * Notice and event URLs are shared by the NSS office over WhatsApp and printed
 * in circulars, so a slug is effectively permanent once published — the admin UI
 * only auto-fills it while an item is still a draft.
 */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    // Strip combining marks so "Sanchālan" becomes "sanchalan" rather than losing
    // the letter entirely.
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Appends -2, -3 … until the slug is unique among `taken`. */
export function uniqueSlug(base: string, taken: Set<string>): string {
  const root = base || "item";
  if (!taken.has(root)) return root;
  for (let n = 2; n < 500; n += 1) {
    const candidate = `${root}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${root}-${Date.now()}`;
}
