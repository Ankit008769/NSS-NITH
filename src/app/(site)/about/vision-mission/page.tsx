import type { Metadata } from "next";

import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

const SLUG = "about/vision-mission";

export const generateMetadata = (): Promise<Metadata> =>
  cmsMetadata(SLUG, "Vision & Mission");

export default function VisionMissionPage() {
  return (
    <CmsPage
      slug={SLUG}
      crumbs={[{ label: "About", href: "/about/nss" }, { label: "Vision & Mission" }]}
      lead="What the unit sets out to do, and the principles it works by."
      fallbackTitle="Vision & Mission"
    />
  );
}
