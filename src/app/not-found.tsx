import type { Metadata } from "next";

import { NotFoundBody } from "@/components/layout/not-found-body";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/**
 * Global 404 for URLs that match no route at all. It renders under the bare root
 * layout, so it carries the site chrome itself — a visitor who mistypes a URL should
 * still land on something that looks like the NSS website, with a way onward.
 */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <NotFoundBody />
      </main>
      <SiteFooter />
    </>
  );
}
