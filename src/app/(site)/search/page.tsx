import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { searchContent } from "@/server/repos";

export const metadata: Metadata = {
  title: "Search",
  description: "Search notices, events, programmes and documents.",
};

/**
 * Search runs in the repository layer: Postgres full-text when the database is
 * up, a substring scan over the snapshot when it is not. See
 * server/repos/search.ts.
 *
 * This page is a plain GET form with server-rendered results, so a search is a
 * linkable URL and works with JavaScript disabled.
 */
export default async function SearchPage(props: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await props.searchParams;
  const results = await searchContent(q);
  const searched = q.trim().length >= 2;

  return (
    <PageShell
      crumbs={[{ label: "Search" }]}
      title="Search"
      lead="Search notices, events, programmes and documents."
      wide
    >
      <form action="/search" method="get" role="search" className="max-w-xl">
        <label htmlFor="q" className="block font-medium text-ink-900">
          Search this website
        </label>
        <div className="mt-2 flex gap-2">
          <input
            type="search"
            id="q"
            name="q"
            defaultValue={q}
            placeholder="e.g. blood donation, enrolment, annual report"
            aria-describedby="q-hint"
            className="min-h-11 w-full rounded-md border border-ink-300 bg-paper px-3 text-body text-ink-900 placeholder:text-ink-500"
          />
          <button
            type="submit"
            data-hc-edge=""
            className="inline-flex min-h-11 shrink-0 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            Search
          </button>
        </div>
        <p id="q-hint" className="mt-2 text-sm text-ink-500">
          Enter at least two characters.
        </p>
      </form>

      <div className="mt-8">
        {searched ? (
          <>
            <p className="mb-4 text-sm text-ink-500" role="status">
              {results.length} {results.length === 1 ? "result" : "results"} for
              &ldquo;{q}&rdquo;
            </p>
            {results.length > 0 ? (
              <ul className="divide-y divide-ink-300 border-y border-ink-300">
                {results.map((result) => (
                  <li key={`${result.kind}-${result.href}-${result.title}`} className="py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={result.href}
                        className="font-medium text-navy-700 hover:underline"
                      >
                        {result.title}
                      </Link>
                      <Badge variant="category">{result.kind}</Badge>
                      {result.meta && (
                        <span className="text-sm text-ink-500" data-tabular>
                          {result.meta}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="No results"
                description="Try a different word, or browse the notices and events pages."
              />
            )}
          </>
        ) : (
          <EmptyState
            title="Enter a search term"
            description="Results cover notices, events, programmes and documents."
          />
        )}
      </div>
    </PageShell>
  );
}
