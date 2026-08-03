import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { Callout } from "@/components/ui/card";
import { getContact } from "@/server/repos/settings";

export const metadata: Metadata = {
  title: "Accessibility Statement",
  description:
    "Accessibility conformance, how it was tested, and the known limitations of the NSS NIT Hamirpur website.",
};

/**
 * Written against measured results, not intentions.
 *
 * Every claim here corresponds to something actually checked — most by the
 * automated gates in tests/e2e, the rest by scripts/check-contrast. The known
 * limitations section matters as much as the rest: a statement claiming full
 * conformance without a screen-reader pass is worse than no statement at all,
 * because it tells a disabled visitor the site was tested for them when it was
 * not.
 *
 * If conformance changes, update this page *and* LAST_REVIEWED.
 */
const LAST_REVIEWED = "2026-08-03";
const LAST_REVIEWED_LABEL = "3 August 2026";

export default async function AccessibilityStatementPage() {
  const contact = await getContact();

  return (
    <PageShell
      crumbs={[{ label: "Accessibility Statement" }]}
      title="Accessibility Statement"
      lead="What this website does to be usable by everyone, how that was tested, and where it currently falls short."
    >
      <Callout tone="warning" title="This website is still under construction">
        The statement below describes what has been built and measured so far. It
        will be reviewed again, and this page updated, before the site launches
        publicly.
      </Callout>

      <Prose>
        <h2 id="target">Conformance target</h2>
        <p>
          This website aims to conform to{" "}
          <strong>Web Content Accessibility Guidelines (WCAG) 2.1 Level AA</strong>{" "}
          and to the{" "}
          <strong>
            Guidelines for Indian Government Websites and Apps (GIGW) 3.0
          </strong>
          .
        </p>
        <p>
          Current status: <strong>partially conformant</strong>. Automated rule
          checking, keyboard operation, reflow and contrast all pass across the
          site. A screen-reader review has not yet been carried out, so full
          conformance is <strong>not</strong> claimed.
        </p>

        <h2 id="tested">How this was tested</h2>
        <p>
          These checks run automatically whenever the website changes. A change
          that breaks one of them fails the build.
        </p>
        <ul>
          <li>
            <strong>Automated rule checking</strong> — axe-core against WCAG 2.0
            and 2.1, levels A and AA, across seventeen page templates covering
            every distinct layout, in both the standard and high-contrast themes,
            plus the staff sign-in page.
          </li>
          <li>
            <strong>Keyboard operation</strong> — the skip link is confirmed to be
            the first focusable element and to move focus to the main content;
            every interactive element on the home page is confirmed to show a
            visible focus indicator; a notice is opened using only the keyboard;
            the mobile navigation drawer is opened, closed with Escape, and focus
            confirmed to return to the button that opened it.
          </li>
          <li>
            <strong>Reflow and resize</strong> — every template is checked for
            horizontal scrolling at a 320&nbsp;pixel viewport width and at 200%
            zoom.
          </li>
          <li>
            <strong>Target size</strong> — controls are checked against a
            44&nbsp;pixel minimum height, and links against the 24&nbsp;pixel
            minimum in WCAG 2.5.8.
          </li>
          <li>
            <strong>Colour contrast</strong> — the palette is checked against WCAG
            ratios on every build, including a rule keeping the brand accent red
            out of text, where it does not reach 4.5:1.
          </li>
        </ul>

        <h2 id="features">Accessibility features</h2>
        <ul>
          <li>
            <strong>Skip to main content</strong> — the first focusable element on
            every page, visible when focused
          </li>
          <li>
            <strong>Text resize</strong> — A− / A / A+ controls in the top bar
            scale the whole page; the setting is remembered and applied before the
            page is drawn, so there is no flash of the previous size
          </li>
          <li>
            <strong>High-contrast mode</strong> — a black-and-white theme with a
            yellow focus indicator, toggled from the top bar and remembered
          </li>
          <li>
            <strong>Keyboard operation</strong> — every menu, control and form can
            be reached and operated by keyboard, with a visible focus indicator
            throughout
          </li>
          <li>
            <strong>Reduced motion</strong> — animation and carousel rotation stop
            when your system asks for reduced motion
          </li>
          <li>
            <strong>Carousel controls</strong> — the home page carousel does not
            rotate automatically by default, and has explicit previous, pause and
            next controls
          </li>
          <li>
            <strong>Meaning is never carried by colour alone</strong> — status
            labels such as &ldquo;New&rdquo; and &ldquo;Draft&rdquo; always include
            the word, and links inside body text are underlined
          </li>
          <li>
            <strong>Image descriptions</strong> — a description is required before
            a photograph can be uploaded, enforced by the server and not only by
            the form
          </li>
          <li>
            <strong>Structure</strong> — proper landmarks, one main heading per
            page, headings in order, and tables with captions and header scopes
          </li>
        </ul>

        <h2 id="known-issues">Known limitations</h2>
        <p>We would rather list these than let you discover them.</p>
        <ul>
          <li>
            <strong>No screen-reader review yet.</strong> Testing with NVDA and
            VoiceOver has not been carried out. Automated tools catch only part of
            what matters — by most estimates about a third of accessibility
            problems — so passing them is a floor, not proof.
          </li>
          <li>
            <strong>Hindi is not available yet.</strong> The language toggle in the
            top bar is not active. The site is currently English only.
          </li>
          <li>
            <strong>Uploaded PDFs may not be accessible.</strong> Reports and
            circulars are published as supplied. Older scanned documents may have
            no text layer and may not be readable by a screen reader. If you need
            one in an accessible format, ask and we will provide it.
          </li>
          <li>
            <strong>Photographs are still being added.</strong> Where one has not
            been uploaded, a labelled placeholder describes what belongs there.
          </li>
          <li>
            <strong>Video has not been published yet.</strong> When it is, every
            video will carry captions or a transcript.
          </li>
        </ul>

        <h2 id="feedback">Tell us about a problem</h2>
        <p>
          If you cannot use part of this website, please tell us. Describe the page
          and what went wrong, and we will fix it or send you the information in
          another format.
        </p>
        <ul>
          <li>
            Use the <Link href="/feedback">feedback form</Link>
          </li>
          <li>
            Email <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </li>
          <li>
            Write to the NSS office — the address is on the{" "}
            <Link href="/contact">contact page</Link>
          </li>
        </ul>
        <p>
          We aim to reply within seven working days. If you are not satisfied with
          the response, you can escalate to the institute administration.
        </p>

        <h2 id="review">Review</h2>
        <p>
          This statement was last reviewed on{" "}
          <time dateTime={LAST_REVIEWED}>{LAST_REVIEWED_LABEL}</time>. It is
          reviewed whenever the accessibility of the site changes, and at least
          once a year.
        </p>
      </Prose>
    </PageShell>
  );
}
