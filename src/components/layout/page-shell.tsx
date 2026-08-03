import type { ReactNode } from "react";
import { Breadcrumb, PageHeader, type Crumb } from "@/components/ui/breadcrumb";
import { siteMeta } from "@/lib/site-meta";
import { formatDate } from "@/lib/utils";

/**
 * Standard content page: breadcrumb, one h1, body, last-updated stamp.
 *
 * The stamp is on every content page because GIGW expects it, and putting it in the
 * shell rather than in each page means it cannot be forgotten on a new route.
 */
export function PageShell({
  crumbs,
  title,
  lead,
  children,
  wide = false,
}: {
  crumbs: Crumb[];
  title: string;
  lead?: string;
  children: ReactNode;
  /** Opt out of the prose measure for grid-heavy pages. */
  wide?: boolean;
}) {
  return (
    <>
      <Breadcrumb items={crumbs} />
      <PageHeader title={title} lead={lead} />
      <div className="container-content py-8 sm:py-10">
        <div className={wide ? undefined : "measure"}>{children}</div>

        <p className="mt-12 border-t border-ink-300 pt-4 text-xs text-ink-500">
          Last updated:{" "}
          <time dateTime={siteMeta.lastUpdated}>
            {formatDate(siteMeta.lastUpdated)}
          </time>
        </p>
      </div>
    </>
  );
}

/** Prose block with the site's vertical rhythm. Use inside PageShell. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-4 text-ink-700 [&_h2]:mt-8 [&_h2]:text-h2 [&_h3]:mt-6 [&_h3]:text-h3 [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_strong]:text-ink-900 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
      {children}
    </div>
  );
}
