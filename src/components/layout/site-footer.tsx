import Link from "next/link";
import { NithLockupOnDark, NssEmblem } from "@/components/brand/emblems";
import {
  footerNav,
  importantLinks,
  siteConfig,
  statutoryLinks,
} from "@/lib/site-config";
import { formatDate } from "@/lib/utils";
import { siteMeta } from "@/lib/site-meta";
import { getContentStatus } from "@/server/repos";
import { getLastUpdated } from "@/server/repos/freshness";
import { getContact, getSocials } from "@/server/repos/settings";

/**
 * Footer. The "last updated" stamp, the content-ownership line and the statutory
 * link row are GIGW requirements, not decoration (doc 04 §2).
 */
export async function SiteFooter() {
  const [status, contact, socials, lastUpdated] = await Promise.all([
    getContentStatus(),
    getContact(),
    getSocials(),
    getLastUpdated(),
  ]);

  // The newest change to published content, not the build date. An auditor will
  // check that this moves when content moves — and, just as importantly, that it
  // does not move when nothing has changed. `siteMeta.lastUpdated` remains the
  // floor for the snapshot case, where there is no database to ask.
  const stamp = (lastUpdated?.toISOString() ?? siteMeta.lastUpdated).slice(0, 10);
  return (
    <footer className="mt-16 bg-navy-900 text-paper">
      {/* Important links — institutional convention, cf. nith.ac.in */}
      <div className="border-b border-navy-700">
        <div className="container-content py-6">
          <h2 className="text-sm font-bold tracking-widest text-navy-300 uppercase">
            Important Links
          </h2>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {importantLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  // inline-block + padding lifts the tap target past 24px
                  // (WCAG 2.5.8). Link lists get no exemption; prose links do.
                  className="inline-flex min-h-11 items-center text-paper/90 hover:text-paper hover:underline"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-content grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-5">
        {/* Identity + contact */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            {/* alt="" — the organisation name sits immediately beside it. */}
            <NssEmblem size={44} className="shrink-0" />
            <div>
              <p className="font-serif text-h4 font-semibold">{siteConfig.name}</p>
              <p className="text-sm text-paper/80">{siteConfig.institute}</p>
            </div>
          </div>

          {/*
            The footer is navy-900 — the one surface where the *full* NITH
            lockup is legible. Its institute name is set in white, so anywhere
            lighter it would simply not appear.
          */}
          <a
            href={siteConfig.instituteUrl}
            rel="noreferrer"
            className="mt-4 inline-flex min-h-11 items-center"
          >
            <NithLockupOnDark
              width={230}
              alt={`${siteConfig.institute} (opens the institute website)`}
            />
          </a>
          <p className="mt-3 text-xs font-semibold tracking-[0.18em] text-paper/70 uppercase">
            {siteConfig.motto}
          </p>

          {/* Editable under Settings; falls back to lib/site-config.ts. */}
          <address className="mt-5 space-y-1 text-sm text-paper/85 not-italic">
            <p>{contact.office}</p>
            <p>{contact.address}</p>
            {contact.officeHours && <p>{contact.officeHours}</p>}
            <p>
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex min-h-11 items-center hover:underline"
              >
                {contact.email}
              </a>
            </p>
            <p>
              <a
                href={`tel:${contact.phone.replace(/\s/g, "")}`}
                className="inline-flex min-h-11 items-center hover:underline"
              >
                {contact.phone}
              </a>
            </p>
          </address>

          {/* Rendered only when at least one network has been filled in — an
              empty row of dead links is worse than no row. */}
          {socials.length > 0 && (
            <nav aria-label="Social media" className="mt-4">
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {socials.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      rel="noreferrer"
                      target="_blank"
                      className="inline-flex min-h-11 items-center text-paper/85 underline hover:text-paper"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        {footerNav.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-sm font-bold tracking-widest text-navy-300 uppercase">
              {column.heading}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-paper/85 hover:text-paper hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Statutory row */}
      <div className="border-t border-navy-700">
        <div className="container-content py-5">
          <nav aria-label="Website policies">
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {statutoryLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-paper/85 hover:text-paper hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-5 flex flex-col gap-2 border-t border-navy-800 pt-5 text-xs text-paper/70 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Content owned and maintained by Ankit Bhukar.{" "}
              
            </p>
            <p data-tabular>
              Last updated:{" "}
              <time dateTime={stamp}>{formatDate(stamp)}</time>
            </p>
          </div>

          {/*
            Zero-service fallback notice (doc 03 §5). When the database is
            unreachable the site keeps serving the last exported snapshot — but it
            says so, because a visitor reading an exam notice deserves to know the
            page might be stale. Silent degradation would be worse than an error.
          */}
          {status.source === "fallback" && (
            <p
              role="status"
              className="mt-4 rounded-md border border-paper/25 bg-paper/5 px-3 py-2 text-xs text-paper/80"
            >
              Live updates are temporarily unavailable — showing the most recent
              saved copy of this website
              {status.staleSince && (
                <>
                  {" from "}
                  <time dateTime={status.staleSince} data-tabular>
                    {formatDate(status.staleSince)}
                  </time>
                </>
              )}
              . Please check back shortly for the latest notices.
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
