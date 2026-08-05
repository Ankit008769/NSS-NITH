import Link from "next/link";
import { NithEmblem, NssEmblem } from "@/components/brand/emblems";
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
            {/*
              The inert EN / हिंदी toggle used to sit here. It was removed, for
              two measured reasons:

              1. The single Devanagari word pulled a 98 KiB font subset on every
                 page — 23% of total page weight — for a control that did
                 nothing.
              2. It advertised a language that is not available. The
                 accessibility statement already says so in writing; showing a
                 dead toggle contradicted it.

              Restore both this and the `devanagari` subset in app/layout.tsx
              together, when next-intl actually lands.
            */}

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
            {/*
              The real NSS emblem. `alt=""` on purpose: the link's accessible
              name already comes from the "National Service Scheme / NIT
              Hamirpur" text beside it, so labelling the image too would make a
              screen reader announce the organisation twice.

              `priority` because this is above the fold on every page and is a
              LCP candidate on short pages.
            */}
            <NssEmblem size={56} className="shrink-0 sm:hidden" priority />
            <NssEmblem size={68} className="hidden shrink-0 sm:block" priority />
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

          {/*
            Institute emblem, right-aligned per the nith.ac.in convention.

            This is the *cropped* gold emblem, not the full lockup — the supplied
            lockup renders its institute name in white for a dark background and
            would be invisible here. It links out to the institute, so unlike the
            NSS mark it has no adjacent text and does need real alt text.
          */}
          <a
            href={siteConfig.instituteUrl}
            rel="noreferrer"
            className="hidden shrink-0 md:block"
          >
            <NithEmblem size={60} alt={`${siteConfig.institute} (opens the institute website)`} />
          </a>
        </div>
      </header>

      {/* 4 ── Primary nav */}
      <PrimaryNav />
    </>
  );
}
