import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = {
  title: "Videos",
  description: "Video recordings of NSS activities at NIT Hamirpur.",
};

export default function VideosPage() {
  return (
    <PageShell
      crumbs={[{ label: "Gallery", href: "/gallery" }, { label: "Videos" }]}
      title="Videos"
      lead="Recordings from camps, drives and awareness programmes."
      wide
    >
      {/*
        This used to state that the admin panel already blocks videos without a
        transcript. It does not — video upload is not built, so there is nothing
        to block. Publishing a claim about an accessibility control that does not
        exist is the exact failure an accessibility statement is meant to prevent,
        so the wording is now future-tense and true.
      */}
      <p className="mb-6 rounded-md border-l-4 border-navy-600 bg-navy-50 p-4 text-sm text-ink-700">
        Video is not yet published on this website. When it is, every video will
        carry captions or a transcript — a WCAG 2.1 Level AA requirement and a GIGW
        3.0 checkpoint — and the administration panel will require one before a
        video can be published.
      </p>

      <EmptyState
        title="No videos uploaded yet"
        description="Video content is added by the NSS office through the administration panel."
      />
    </PageShell>
  );
}
