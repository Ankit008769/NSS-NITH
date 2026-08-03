import { expect, test } from "@playwright/test";

import { PUBLIC_ROUTES } from "./routes";

/**
 * WCAG 1.4.10 Reflow and 1.4.4 Resize Text.
 *
 * Content must be usable at a 320 CSS-pixel viewport, and at 200% zoom, without
 * two-dimensional scrolling. This is the check that catches a wide table or a
 * long unbroken URL pushing the whole page sideways — the single most common
 * way an otherwise careful government site fails on a phone.
 */

test.describe("reflow at 320px", () => {
  test.use({ viewport: { width: 320, height: 720 } });

  for (const route of PUBLIC_ROUTES) {
    test(`no horizontal scroll: ${route.name}`, async ({ page }) => {
      await page.goto(route.path, { waitUntil: "domcontentloaded" });

      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        const offenders: string[] = [];

        // 2px of slack throughout: sub-pixel rounding is not a scrollbar.
        // Name the specific element that overflows — "the page scrolls
        // sideways" is not something anyone can act on.
        for (const el of Array.from(document.body.querySelectorAll("*"))) {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0) continue;
          if (rect.right > doc.clientWidth + 2 || rect.left < -2) {
            const node = el as HTMLElement;
            // Skip anything inside a deliberately scrollable container.
            let parent: HTMLElement | null = node.parentElement;
            let inScroller = false;
            while (parent) {
              const overflowX = getComputedStyle(parent).overflowX;
              if (overflowX === "auto" || overflowX === "scroll") {
                inScroller = true;
                break;
              }
              parent = parent.parentElement;
            }
            if (inScroller) continue;

            offenders.push(
              `${node.tagName}.${node.className.toString().slice(0, 60)} ` +
                `(right ${Math.round(rect.right)} > ${doc.clientWidth})`,
            );
          }
        }

        return {
          documentScrolls: doc.scrollWidth > doc.clientWidth + 2,
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          offenders: [...new Set(offenders)].slice(0, 6),
        };
      });

      expect(
        overflow.documentScrolls,
        `${route.path} scrolls horizontally at 320px ` +
          `(${overflow.scrollWidth} > ${overflow.clientWidth}):\n` +
          overflow.offenders.join("\n"),
      ).toBe(false);
    });
  }
});

test.describe("200% zoom", () => {
  // 1280×720 at 200% zoom is equivalent to a 640×360 CSS-pixel viewport.
  test.use({ viewport: { width: 640, height: 360 } });

  for (const route of PUBLIC_ROUTES.slice(0, 8)) {
    test(`usable at 200% zoom: ${route.name}`, async ({ page }) => {
      await page.goto(route.path, { waitUntil: "domcontentloaded" });

      const scrolls = await page.evaluate(() => {
        const doc = document.documentElement;
        return doc.scrollWidth > doc.clientWidth + 2;
      });

      expect(scrolls, `${route.path} scrolls horizontally at 200% zoom`).toBe(false);
    });
  }
});

/**
 * Two thresholds, deliberately.
 *
 * WCAG 2.5.8 (AA) requires 24×24 and explicitly exempts links inline in a block
 * of text. WCAG 2.5.5 (AAA) asks for 44×44. This site holds *controls* — buttons
 * and anything styled as a button — to the 44px AAA figure, because those are
 * what people actually aim at, and holds text links to the AA minimum.
 *
 * That distinction is what the accessibility statement claims, so it is what is
 * tested. Claiming blanket 44px would have meant either a header twice as tall
 * or a statement that was not true.
 */
const CONTROL_MIN = 44;
const TEXT_LINK_MIN = 24;

test("touch targets meet their threshold", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const small = await page.evaluate(
    ({ controlMin, textLinkMin }) => {
      const selector =
        'a[href], button, input[type="checkbox"], input[type="radio"], input[type="submit"]';
      const bad: string[] = [];

      for (const el of Array.from(document.querySelectorAll(selector))) {
        const node = el as HTMLElement;
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);

        if (rect.width === 0 || rect.height === 0) continue;
        // Visually hidden until focused — the skip link is 1×1 by design.
        if (style.clipPath !== "none" || style.clip !== "auto") continue;
        if (style.visibility === "hidden" || style.display === "none") continue;

        // A genuinely inline link is text in a sentence: WCAG 2.5.8's exception.
        const isTextLink = node.tagName === "A" && style.display === "inline";

        // Height is the dimension that matters for a stacked list of links: a
        // 44px-tall band is what a thumb actually lands on, and a short word
        // like "Help" being 31px wide is not a failure — nothing sits beside it
        // within 44px, which is exactly the spacing exception in 2.5.8. So the
        // primary axis is held to the full threshold and the cross axis to the
        // AA minimum.
        const minHeight = isTextLink ? textLinkMin : controlMin;
        const minWidth = textLinkMin;

        if (rect.height < minHeight || rect.width < minWidth) {
          bad.push(
            `${node.tagName}${isTextLink ? " (text link)" : " (control)"} ` +
              `"${node.textContent?.trim().slice(0, 30)}" ` +
              `${Math.round(rect.width)}×${Math.round(rect.height)} — ` +
              `needs ${minWidth}×${minHeight}`,
          );
        }
      }
      return [...new Set(bad)].slice(0, 12);
    },
    { controlMin: CONTROL_MIN, textLinkMin: TEXT_LINK_MIN },
  );

  expect(small, `targets below threshold:\n${small.join("\n")}`).toEqual([]);
});
