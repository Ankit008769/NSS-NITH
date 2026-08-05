import type { Metadata } from "next";
import { Noto_Sans, Noto_Serif } from "next/font/google";

import { accessibilityBootScript } from "@/components/layout/accessibility-controls";
import { siteConfig } from "@/lib/site-config";
import { env } from "@/lib/env";
import "./globals.css";

/**
 * Root layout — document shell only.
 *
 * The public chrome lives in app/(site)/layout.tsx and the admin chrome in
 * app/(admin)/layout.tsx, so /nssadmin is not wrapped in the site header and
 * footer. Only genuinely global things belong here: fonts, tokens, and the
 * accessibility-preference bootstrap.
 */
/*
 * Variable fonts, deliberately — `weight` is omitted so next/font fetches the
 * single variable file per family rather than one static file per weight.
 *
 * Measured: five static weights cost 519 KiB of font on the home page (67% of
 * total page weight), which on Lighthouse's simulated 1.5 Mbps profile alone
 * pushed LCP to 5.5s. A variable face covers 300–700 continuously in one file,
 * so adding the light display weight now costs nothing extra instead of pulling
 * two more downloads.
 *
 * `latin` only. `latin-ext` was preloading 348 KiB across the two families —
 * 45% of the whole page — and an audit of the codebase found exactly one
 * character in that range (the macron in a *comment* in lib/slug.ts). Nothing
 * rendered needs it.
 *
 * If an editor later types a name with a macron, `font-display: swap` means it
 * falls back to the system serif/sans for that glyph rather than showing tofu —
 * a slightly different letterform on rare words, in exchange for roughly two
 * seconds on a 1.5 Mbps connection. Re-add the subset if real content starts
 * using it regularly.
 */
const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  display: "swap",
});

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${siteConfig.name} — ${siteConfig.institute}`,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.shortName,
  openGraph: {
    type: "website",
    siteName: `${siteConfig.name}, ${siteConfig.institute}`,
    locale: "en_IN",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${notoSans.variable} ${notoSerif.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Restores saved text-size / high-contrast preferences before first paint,
            so the page never flashes the default and then jumps. */}
        <script dangerouslySetInnerHTML={{ __html: accessibilityBootScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-ink-50 antialiased">
        {children}
      </body>
    </html>
  );
}
