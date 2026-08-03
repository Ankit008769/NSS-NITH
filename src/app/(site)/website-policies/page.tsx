import type { Metadata } from "next";

import { CmsPage, cmsMetadata } from "@/components/content/cms-page";

const SLUG = "website-policies";

export const generateMetadata = (): Promise<Metadata> =>
  cmsMetadata(SLUG, "Website Policies");

export default function WebsitePoliciesPage() {
  return (
    <CmsPage
      slug={SLUG}
      crumbs={[{ label: "Website Policies" }]}
      lead="Privacy, copyright, hyperlinking and terms of use."
      fallbackTitle="Website Policies"
    />
  );
}
