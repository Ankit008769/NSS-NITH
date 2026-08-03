import { notFound } from "next/navigation";

import { PageBlocks } from "@/components/content/page-blocks";
import { PageShell } from "@/components/layout/page-shell";
import { readBlocks } from "@/server/admin/page-blocks";
import { getPage } from "@/server/repos";

import type { Crumb } from "@/components/ui/breadcrumb";

/**
 * Renders a standing page from the CMS at a fixed public URL.
 *
 * Each of these pages keeps its own route file rather than being served from a
 * catch-all: the URLs are statutory and referenced from the footer, so they
 * should exist in the routing table and be visible in the build output, not
 * conjured at request time by a wildcard that would also swallow every typo on
 * the site as a 200.
 */
export async function CmsPage({
  slug,
  crumbs,
  lead,
  fallbackTitle,
}: {
  slug: string;
  crumbs: Crumb[];
  lead?: string;
  /** Used only if the record is missing entirely. */
  fallbackTitle?: string;
}) {
  const page = await getPage(slug);

  // A missing *statutory* page is a real problem, so it 404s loudly rather than
  // rendering an empty shell that looks deliberate. The snapshot fallback means
  // this only happens if the page was never seeded.
  if (!page) {
    if (!fallbackTitle) notFound();
    return (
      <PageShell crumbs={crumbs} title={fallbackTitle} {...(lead ? { lead } : {})}>
        <p className="text-ink-700">
          This page has not been written yet. The NSS office can add it from the
          administration panel.
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell crumbs={crumbs} title={page.title} {...(lead ? { lead } : {})}>
      <PageBlocks blocks={readBlocks(page.blocks)} />
    </PageShell>
  );
}

/** Shared metadata builder so each route's `generateMetadata` stays one line. */
export async function cmsMetadata(slug: string, fallbackTitle: string) {
  const page = await getPage(slug);
  return {
    title: page?.seoTitle ?? page?.title ?? fallbackTitle,
    ...(page?.seoDescription ? { description: page.seoDescription } : {}),
  };
}
