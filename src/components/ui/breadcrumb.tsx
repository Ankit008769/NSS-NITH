import Link from "next/link";

export type Crumb = { label: string; href?: string };

/** Breadcrumbs appear on every page except Home (doc 02 §5). */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-ink-300 bg-paper">
      <div className="container-content">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 py-3 text-sm">
          <li>
            <Link href="/" className="text-navy-600 hover:underline">
              Home
            </Link>
          </li>
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <li key={`${item.label}-${i}`} className="flex items-center gap-2">
                <span aria-hidden="true" className="text-ink-300">
                  /
                </span>
                {item.href && !isLast ? (
                  <Link href={item.href} className="text-navy-600 hover:underline">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-ink-500" aria-current={isLast ? "page" : undefined}>
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

/**
 * Standard page header: title, optional lead paragraph, optional meta row.
 * Guarantees exactly one <h1> per page.
 */
export function PageHeader({
  title,
  lead,
  meta,
}: {
  title: string;
  lead?: string;
  meta?: React.ReactNode;
}) {
  return (
    <header className="border-b border-ink-300 bg-paper">
      <div className="container-content py-8 sm:py-10">
        <h1 className="text-h1">{title}</h1>
        {lead && <p className="measure mt-3 text-body text-ink-700">{lead}</p>}
        {meta && <div className="mt-4">{meta}</div>}
        <div className="mt-6 h-1 w-16 bg-red-500" aria-hidden="true" />
      </div>
    </header>
  );
}
