import type { Metadata } from "next";

import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

const SLUG = "disclaimer";

export const generateMetadata = (): Promise<Metadata> => cmsMetadata(SLUG, "Disclaimer");

export default function DisclaimerPage() {
  return (
    <CmsPage
      slug={SLUG}
      crumbs={[{ label: "Disclaimer" }]}
      lead="The status of the information published here."
      fallbackTitle="Disclaimer"
    />
  );
}
