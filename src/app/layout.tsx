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
const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  // No 300/light: it fails contrast at small sizes and reads cheap on projectors.
  weight: ["400", "500", "600", "700"],
});

const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["400", "600", "700"],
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
