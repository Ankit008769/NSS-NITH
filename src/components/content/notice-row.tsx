import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { PdfChip } from "@/components/ui/pdf-chip";
import type { Notice } from "@/content/types";
import { formatDateShort, isNew } from "@/lib/utils";

/**
 * The workhorse row of the whole site. Table density, not cards — people arrive
 * looking for one specific notice and scan by date.
 *
 * `compact` is the homepage variant: no attachments, no summary.
 */
export function NoticeRow({
  notice,
  compact = false,
}: {
  notice: Notice;
  compact?: boolean;
}) {
  const fresh = isNew(notice.publishedAt);

  return (
    <li
      className={
        "flex gap-3 border-b border-ink-300 py-3 last:border-0 sm:gap-4 " +
        (notice.isPinned ? "border-l-4 border-l-navy-600 pl-3" : "")
      }
    >
      <time
        dateTime={notice.publishedAt}
        data-tabular
        className="w-24 shrink-0 pt-0.5 text-sm text-ink-500"
      >
        {formatDateShort(notice.publishedAt)}
      </time>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {/*
            `py-2.5` takes the row's primary target to 44px tall (WCAG 2.5.8)
            without changing the visual rhythm — this is the link people actually
            tap on a phone, and 26px was not enough.
          */}
          <Link
            href={`/notices/${notice.slug}`}
            className="inline-flex min-h-11 items-center py-2.5 font-medium text-navy-700 hover:underline"
          >
            {notice.title}
          </Link>
          {/* Badge text is always present — never colour alone (WCAG 1.4.1). */}
          {fresh && <Badge variant="new">New</Badge>}
          {notice.isPinned && <Badge variant="category">Pinned</Badge>}
        </div>

        {!compact && (
          <>
            <p className="mt-1 text-sm text-ink-500">{notice.summary}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant="category">{notice.category}</Badge>
              {notice.attachments?.map((a) => (
                <PdfChip
                  key={a.title}
                  href={a.href}
                  label={a.title}
                  bytes={a.bytes}
                  pages={a.pages}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </li>
  );
}
