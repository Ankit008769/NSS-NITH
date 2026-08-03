import Link from "next/link";

import { KonarkWheel } from "@/components/brand/konark-wheel";
import { ButtonLink } from "@/components/ui/button";

/**
 * Shared by two not-found boundaries: `app/not-found.tsx` (an unmatched URL, which
 * renders under the bare root layout and therefore supplies its own chrome) and
 * `app/(site)/not-found.tsx` (a `notFound()` thrown inside a site route, where the
 * group layout already provides the chrome). Rendering the chrome in only one of
 * the two is what keeps a 404 from showing two headers.
 *
 * A 404 is a dead end unless it offers a way out (doc 04 §3) — hence search and the
 * pages people are usually actually looking for.
 */
export function NotFoundBody() {
  return (
    <div className="container-content py-16 text-center">
      <KonarkWheel size={56} className="mx-auto text-ink-300" />
      <p className="mt-6 text-sm font-bold tracking-widest text-ink-500 uppercase">
        Error 404
      </p>
      <h1 className="mt-2 text-h1">Page not found</h1>
      <p className="measure mx-auto mt-3 text-ink-700">
        The page you asked for does not exist, or it may have been moved or archived.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="primary">
          Go to the home page
        </ButtonLink>
        <ButtonLink href="/search" variant="secondary">
          Search this website
        </ButtonLink>
      </div>

      <nav aria-label="Suggested pages" className="mt-10">
        <h2 className="text-sm font-semibold text-ink-900">You may be looking for</h2>
        <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          {[
            { label: "Announcements & Notices", href: "/notices" },
            { label: "Events", href: "/events" },
            { label: "Programmes", href: "/programmes" },
            { label: "Reports & Documents", href: "/reports" },
            { label: "Join NSS", href: "/join" },
            { label: "Archive", href: "/archive" },
          ].map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-navy-600 hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
