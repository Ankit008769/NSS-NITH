import Link from "next/link";
import type { Wing } from "@/content/types";

/** Programme wing tile. Icons are inline paths — no icon library in the bundle. */
export function WingTile({ wing }: { wing: Wing }) {
  return (
    <li>
      <Link
        href={`/programmes/${wing.slug}`}
        className="group flex h-full flex-col gap-2 rounded-md border border-ink-300 bg-paper p-4 shadow-card transition-colors duration-150 hover:border-navy-600 hover:bg-navy-50"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-navy-100 text-navy-600">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d={wing.iconPath} />
          </svg>
        </span>
        <span className="font-serif text-h4 font-semibold text-navy-700 group-hover:underline">
          {wing.name}
        </span>
        <span className="text-sm text-ink-500">{wing.tagline}</span>
      </Link>
    </li>
  );
}
