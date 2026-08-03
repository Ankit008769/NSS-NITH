import Link from "next/link";

/** Standard heading block for admin pages, with optional breadcrumb and action. */
export function AdminPageHeader({
  title,
  lead,
  crumbs,
  action,
}: {
  title: string;
  lead?: string;
  crumbs?: { label: string; href?: string }[];
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-6">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-2">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-500">
            <li>
              <Link href="/nssadmin" className="hover:underline">
                Dashboard
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1.5">
                <span aria-hidden="true">/</span>
                {c.href ? (
                  <Link href={c.href} className="hover:underline">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-ink-700">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-h2">{title}</h1>
          {lead && <p className="measure mt-1 text-ink-700">{lead}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  );
}
