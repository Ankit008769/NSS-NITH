import Link from "next/link";
import { KonarkWheel } from "@/components/brand/konark-wheel";
import { AccessibilityControls } from "@/components/layout/accessibility-controls";
import { PrimaryNav } from "@/components/layout/primary-nav";
import { siteConfig } from "@/lib/site-config";

/**
 * The page chrome, in the order government and institute sites use it (docs/01 §5):
 *   1. affiliation bar   — who this body reports to
 *   2. utility bar       — accessibility tools, language, search
 *   3. masthead          — emblem lockup and motto
 *   4. primary nav       — sticky
 */
export function SiteHeader() {
  return (
    <>
      {/* 1 ── Affiliation bar. The skip link used to live here, but the emergency
           strip renders above the header and would then take first focus — so the
           skip link now sits in the layout, ahead of everything on the page. */}
      <div className="bg-maroon-600 text-paper" data-print="hide">
        <div className="container-content flex flex-wrap items-center justify-between gap-x-4 py-1.5 text-xs">
          <p>
            <span className="hidden sm:inline">{siteConfig.parentOrg}</span>
            <span className="sm:hidden">Govt. of India</span>
          </p>
          <a
            href={siteConfig.instituteUrl}
            className="inline-flex min-h-11 items-center hover:underline"
            rel="noreferrer"
          >
            {siteConfig.institute}
          </a>
        </div>
      </div>

      {/* 2 ── Utility bar */}
      <div className="border-b border-ink-300 bg-navy-50" data-print="hide">
        <div className="container-content flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1">
          <AccessibilityControls />

          <div className="flex items-center gap-1">
            {/* Language toggle is wired up in Phase 7 (next-intl). Present now so the
                shell is laid out for it and the space is accounted for. */}
            <span
              className="inline-flex min-h-8 items-center rounded-sm px-2 text-sm font-semibold text-navy-700"
              aria-current="true"
            >
              English
            </span>
            <span className="text-ink-300" aria-hidden="true">
              |
            </span>
            <span
              className="inline-flex min-h-8 items-center rounded-sm px-2 text-sm text-ink-500"
              title="Hindi translation arrives in Phase 7"
            >
              हिंदी
            </span>

            <span className="mx-1 h-4 w-px bg-ink-300" aria-hidden="true" />

            <Link
              href="/search"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2 text-sm font-semibold text-navy-700 hover:bg-navy-100"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
                focusable="false"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              Search
            </Link>
          </div>
        </div>
      </div>

      {/* 3 ── Masthead */}
      <header className="border-b border-ink-300 bg-paper">
        <div className="container-content flex items-center justify-between gap-4 py-4 sm:py-5">
          <Link href="/" className="flex items-center gap-3 sm:gap-4">
            {/* Placeholder mark — the official NSS emblem is uploaded via the admin
                panel in Phase 4 and swapped in here. See components/brand. */}
            <KonarkWheel
              size={56}
              className="shrink-0 text-navy-600 sm:hidden"
              title="NSS emblem"
            />
            <KonarkWheel
              size={68}
              className="hidden shrink-0 text-navy-600 sm:block"
              title="NSS emblem"
            />
            <span className="block">
              <span className="block font-serif text-h3 leading-tight font-semibold text-navy-700 sm:text-h2">
                {siteConfig.name}
              </span>
              <span className="block text-sm font-medium text-ink-700 sm:text-body">
                {siteConfig.institute}
              </span>
              <span className="mt-1 hidden items-center gap-2 sm:flex">
                <span className="h-px w-6 bg-gold-500" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-[0.18em] text-red-600 uppercase">
                  {siteConfig.motto}
                </span>
              </span>
            </span>
          </Link>

          {/* Institute emblem slot, right-aligned per the nith.ac.in convention. */}
          <div
            className="hidden shrink-0 flex-col items-center justify-center rounded-md border border-dashed border-ink-300 px-3 py-2 text-center md:flex"
            aria-hidden="true"
          >
            <span className="text-xs leading-tight text-ink-500">
              NITH
              <br />
              emblem
            </span>
          </div>
        </div>
      </header>

      {/* 4 ── Primary nav */}
      <PrimaryNav />
    </>
  );
}
