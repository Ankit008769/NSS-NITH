import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { primaryNav, statutoryLinks } from "@/lib/site-config";
import { getWings } from "@/server/repos";

export const metadata: Metadata = {
  title: "Site Map",
  description: "A complete list of pages on the NSS NIT Hamirpur website.",
};

/** Human-readable site map. The machine-readable one is at /sitemap.xml. */
export default async function SiteMapPage() {
  const wings = await getWings();
  return (
    <PageShell
      crumbs={[{ label: "Site Map" }]}
      title="Site Map"
      lead="Every page on this website."
      wide
    >
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <section>
          <h2 className="mb-2 border-b border-ink-300 pb-1 text-h4">Home</h2>
          <ul className="space-y-1 text-sm">
            <li>
              <Link href="/" className="text-navy-600 hover:underline">
                Home
              </Link>
            </li>
            <li>
              <Link href="/notices" className="text-navy-600 hover:underline">
                Announcements & Notices
              </Link>
            </li>
            <li>
              <Link href="/search" className="text-navy-600 hover:underline">
                Search
              </Link>
            </li>
            <li>
              <Link href="/archive" className="text-navy-600 hover:underline">
                Archive
              </Link>
            </li>
          </ul>
        </section>

        {primaryNav
          .filter((group) => group.items)
          .map((group) => (
            <section key={group.label}>
              <h2 className="mb-2 border-b border-ink-300 pb-1 text-h4">
                {group.label}
              </h2>
              <ul className="space-y-1 text-sm">
                {group.items?.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-navy-600 hover:underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}

        <section>
          <h2 className="mb-2 border-b border-ink-300 pb-1 text-h4">Wings</h2>
          <ul className="space-y-1 text-sm">
            {wings.map((wing) => (
              <li key={wing.slug}>
                <Link
                  href={`/programmes/${wing.slug}`}
                  className="text-navy-600 hover:underline"
                >
                  {wing.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="mb-2 border-b border-ink-300 pb-1 text-h4">Participate</h2>
          <ul className="space-y-1 text-sm">
            <li>
              <Link href="/join" className="text-navy-600 hover:underline">
                Join NSS
              </Link>
            </li>
            <li>
              <Link href="/faqs" className="text-navy-600 hover:underline">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-navy-600 hover:underline">
                Contact Us
              </Link>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 border-b border-ink-300 pb-1 text-h4">
            Policies & Information
          </h2>
          <ul className="space-y-1 text-sm">
            {statutoryLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-navy-600 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
