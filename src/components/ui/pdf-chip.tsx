import { formatBytes } from "@/lib/utils";

/**
 * Attachment chip. Government sites are largely PDF distribution systems, so the
 * chip states type and size up front — users on metered campus data deserve to know
 * what a tap will cost before they take it.
 */
export function PdfChip({
  href,
  label,
  bytes,
  pages,
}: {
  href: string;
  label: string;
  bytes: number;
  pages?: number;
}) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 rounded-sm border border-ink-300 bg-paper px-2 py-1 text-xs text-navy-600 hover:border-navy-600 hover:bg-navy-50"
      // A download link's purpose must be clear out of context (WCAG 2.4.4).
      aria-label={`${label} — PDF, ${formatBytes(bytes)}${pages ? `, ${pages} pages` : ""}`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        focusable="false"
        className="shrink-0"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
      </svg>
      <span className="font-medium">{label}</span>
      <span className="text-ink-500" data-tabular>
        PDF · {formatBytes(bytes)}
        {pages ? ` · ${pages} pp` : ""}
      </span>
    </a>
  );
}
