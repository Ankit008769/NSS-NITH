import Link from "next/link";

import { getSetting } from "@/server/repos/settings";

/**
 * The emergency notice strip, edited under Settings.
 *
 * Renders nothing at all when it is switched off — no empty container, no
 * reserved space. It sits above the affiliation bar because when it is on, it is
 * the most important thing on the page.
 *
 * `role="alert"` is deliberately *not* used: this is present on first paint
 * rather than appearing in response to something, and an assertive live region
 * would interrupt a screen-reader user mid-sentence on every navigation. It is a
 * landmark with a label instead, so it is reachable and announced normally.
 */
export async function EmergencyStrip() {
  const strip = await getSetting("emergencyStrip");
  if (!strip.isActive || !strip.message) return null;

  return (
    <aside
      aria-label="Important notice"
      className="border-b-2 border-red-700 bg-red-600 text-paper"
      data-print="hide"
    >
      <div className="container-content flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm font-medium">
        <span aria-hidden="true" className="font-bold uppercase">
          Notice
        </span>
        <p className="min-w-0">{strip.message}</p>
        {strip.href && (
          <Link
            href={strip.href}
            className="inline-flex min-h-11 shrink-0 items-center font-semibold underline underline-offset-2"
          >
            {strip.linkLabel || "Read more"}
          </Link>
        )}
      </div>
    </aside>
  );
}
