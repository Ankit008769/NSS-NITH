import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { getFaqs } from "@/server/repos";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Common questions about NSS enrolment, service hours and camps.",
};

export default async function FaqsPage() {
  const faqs = await getFaqs();
  return (
    <PageShell
      crumbs={[{ label: "FAQs" }]}
      title="Frequently Asked Questions"
      lead="Enrolment, service hours, camps and certificates."
    >
      {/*
        Native <details>/<summary>: keyboard-operable, screen-reader-friendly and
        works with JavaScript disabled. No custom accordion needed.
      */}
      <div className="divide-y divide-ink-300 border-y border-ink-300">
        {faqs.map((faq) => (
          <details key={faq.question} className="group py-1">
            <summary className="flex cursor-pointer items-center justify-between gap-4 py-3 font-medium text-navy-700 marker:content-['']">
              {faq.question}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
                focusable="false"
                className="shrink-0 transition-transform duration-150 group-open:rotate-180"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <p className="pb-4 text-ink-700">{faq.answer}</p>
          </details>
        ))}
      </div>

      <p className="mt-8 text-sm text-ink-500 italic">
        Answers are maintained by the NSS office through the administration panel.
      </p>
    </PageShell>
  );
}
