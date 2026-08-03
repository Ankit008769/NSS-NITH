import Link from "next/link";

/**
 * Server-rendered pagination.
 *
 * Plain links, no client state: a page of results is a linkable URL, is
 * crawlable, and works with JavaScript off. The current page is a `<span>`
 * rather than a link to itself, and carries `aria-current="page"`.
 */
export function Pagination({
  page,
  totalPages,
  basePath,
  params,
  label = "Pages",
}: {
  page: number;
  totalPages: number;
  basePath: string;
  /** Existing filters, preserved across page links. */
  params?: Record<string, string | undefined>;
  label?: string;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value) search.set(key, value);
    }
    // Page 1 is the canonical bare URL — `?page=1` would be a duplicate of it
    // for a crawler, and an ugly link to share.
    if (target > 1) search.set("page", String(target));
    const qs = search.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // A compact window: first, last, and the pages either side of the current one.
  const windowed = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const shown = [...windowed]
    .filter((n) => n >= 1 && n <= totalPages)
    .sort((a, b) => a - b);

  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap items-center gap-2">
      {page > 1 && (
        <Link
          href={href(page - 1)}
          rel="prev"
          className="inline-flex min-h-11 items-center rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold text-navy-700 hover:bg-ink-100"
        >
          Previous
        </Link>
      )}

      <ul className="flex flex-wrap items-center gap-1">
        {shown.map((n, i) => {
          const previous = shown[i - 1];
          const gap = previous !== undefined && n - previous > 1;
          return (
            <li key={n} className="flex items-center gap-1">
              {gap && (
                <span aria-hidden="true" className="px-1 text-ink-500">
                  …
                </span>
              )}
              {n === page ? (
                <span
                  aria-current="page"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md bg-navy-600 px-3 text-sm font-bold text-paper"
                  data-tabular
                >
                  {n}
                </span>
              ) : (
                <Link
                  href={href(n)}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-ink-300 bg-paper px-3 text-sm font-semibold text-navy-700 hover:bg-ink-100"
                  data-tabular
                >
                  <span className="sr-only">Page </span>
                  {n}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      {page < totalPages && (
        <Link
          href={href(page + 1)}
          rel="next"
          className="inline-flex min-h-11 items-center rounded-md border border-ink-300 bg-paper px-4 text-sm font-semibold text-navy-700 hover:bg-ink-100"
        >
          Next
        </Link>
      )}
    </nav>
  );
}

/** Clamps a `?page=` value to something sane. */
export function readPage(raw: string | undefined, totalPages: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(Math.floor(n), Math.max(1, totalPages));
}
