import type { Metadata } from "next";

import { NotFoundBody } from "@/components/layout/not-found-body";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/** `notFound()` thrown inside a site route — the (site) layout supplies the chrome. */
export default function SiteNotFound() {
  return <NotFoundBody />;
}
