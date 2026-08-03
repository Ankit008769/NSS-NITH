import { EmergencyStrip } from "@/components/layout/emergency-strip";
import { OrganizationJsonLd } from "@/components/seo/json-ld";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

/**
 * Public site chrome — affiliation bar, accessibility controls, masthead, primary
 * nav and the statutory footer. Kept out of the root layout so the admin panel can
 * opt out of all of it.
 */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <OrganizationJsonLd />
      {/*
        The skip link must be the first focusable element on the page (WCAG
        2.4.1). It lives here rather than inside the header because the emergency
        strip renders above the header, and its link would otherwise take first
        focus — which is exactly what the keyboard test caught.
      */}
      <a href="#main" className="sr-only-focusable">
        Skip to main content
      </a>
      {/* Above the header: when this is showing, it outranks everything else. */}
      <EmergencyStrip />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
