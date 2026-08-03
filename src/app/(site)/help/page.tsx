import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Help",
  description: "How to use this website, supported browsers and accessibility tools.",
};

export default function HelpPage() {
  return (
    <PageShell
      crumbs={[{ label: "Help" }]}
      title="Help"
      lead="Finding your way around this website."
    >
      <Prose>
        <h2>Finding a notice</h2>
        <p>
          The latest notices are on the home page. The{" "}
          <Link href="/notices" className="text-navy-600 hover:underline">
            notices page
          </Link>{" "}
          lists all of them and can be filtered by category. Anything older is in the{" "}
          <Link href="/archive" className="text-navy-600 hover:underline">
            archive
          </Link>
          , organised by year. You can also{" "}
          <Link href="/search" className="text-navy-600 hover:underline">
            search
          </Link>
          .
        </p>

        <h2>Adjusting text size and contrast</h2>
        <p>
          The bar at the top of every page carries <strong>A−</strong>,{" "}
          <strong>A</strong> and <strong>A+</strong> buttons that make the whole page
          smaller or larger, and a <strong>High contrast</strong> button that switches
          to a black-and-white view. Both choices are remembered on your device.
        </p>

        <h2>Using a keyboard</h2>
        <p>
          Press <kbd>Tab</kbd> to move forward through links and controls and{" "}
          <kbd>Shift</kbd> + <kbd>Tab</kbd> to move back. The first thing you reach on
          any page is a <strong>Skip to main content</strong> link. Menus open with{" "}
          <kbd>Enter</kbd> or <kbd>Space</kbd> and close with <kbd>Escape</kbd>.
        </p>

        <h2>Documents</h2>
        <p>
          Documents are published as PDF files. Each download shows its size and page
          count before you open it. You will need a PDF reader — most browsers and
          phones have one built in.
        </p>
        <p>
          If a document is not readable with your screen reader, please contact the NSS
          office and an accessible version will be provided.
        </p>

        <h2>Supported browsers</h2>
        <p>
          This website works in current versions of Chrome, Edge, Firefox and Safari, on
          both desktop and mobile. It is usable at 200% zoom and on narrow screens.
        </p>

        <h2>Something not working?</h2>
        <p>
          Report broken links, incorrect information or accessibility barriers through
          the{" "}
          <Link href="/feedback" className="text-navy-600 hover:underline">
            feedback form
          </Link>
          .
        </p>
      </Prose>
    </PageShell>
  );
}
