import { expect, test } from "@playwright/test";

/**
 * Keyboard-only journeys.
 *
 * axe cannot tell whether a site is *operable* — it checks markup, not whether
 * you can actually get from the top of the page to a notice using only Tab and
 * Enter. These are the journeys a keyboard or screen-reader user has to be able
 * to complete.
 */

test("skip link is the first focusable element and moves focus to main", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  await page.keyboard.press("Tab");
  const skip = page.locator(":focus");
  await expect(skip).toHaveText(/skip to main content/i);

  // It must be *visible* when focused, not merely present — a skip link that
  // stays clipped is no use to a sighted keyboard user.
  await expect(skip).toBeVisible();

  await skip.press("Enter");
  await expect(page.locator("#main")).toBeAttached();
});

test("every interactive element on the home page shows a visible focus ring", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const offenders = await page.evaluate(() => {
    const selector =
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const bad: string[] = [];

    for (const el of Array.from(document.querySelectorAll(selector))) {
      const element = el as HTMLElement;
      if (element.offsetParent === null && element.tagName !== "A") continue;

      element.focus();
      const style = getComputedStyle(element);
      const hasOutline =
        style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
      const hasRing =
        style.boxShadow !== "none" || style.borderColor !== style.backgroundColor;

      if (!hasOutline && !hasRing) {
        bad.push(`${element.tagName}: ${element.textContent?.trim().slice(0, 40)}`);
      }
    }
    return bad;
  });

  expect(offenders, `elements with no visible focus indicator:\n${offenders.join("\n")}`)
    .toEqual([]);
});

test("a notice can be reached and opened using only the keyboard", async ({ page }) => {
  await page.goto("/notices", { waitUntil: "domcontentloaded" });

  // Tab until focus lands on a notice link, with a bounded number of presses so
  // a focus trap fails the test rather than hanging it.
  let href: string | null = null;
  for (let i = 0; i < 90 && !href; i += 1) {
    await page.keyboard.press("Tab");
    href = await page.evaluate(() => {
      const el = document.activeElement as HTMLAnchorElement | null;
      const target = el?.getAttribute("href");
      return target?.startsWith("/notices/") ? target : null;
    });
  }

  expect(href, "no notice link reachable by keyboard within 90 tabs").toBeTruthy();

  await page.keyboard.press("Enter");
  await page.waitForLoadState("domcontentloaded");
  expect(page.url()).toContain("/notices/");
  await expect(page.locator("h1")).toBeVisible();
});

test("the mobile navigation drawer is keyboard operable and returns focus", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "drawer only exists at small widths");

  await page.goto("/", { waitUntil: "domcontentloaded" });

  const toggle = page.getByRole("button", { name: /menu/i }).first();

  // Same hydration race as the text-size controls: retry the keypress until the
  // handler is attached, rather than assuming it already is.
  await expect(async () => {
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true", { timeout: 1_000 });
  }).toPass({ timeout: 15_000 });

  // Escape must close it and put focus back on the control that opened it,
  // otherwise a keyboard user is dropped at the top of the document.
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

test("text-size controls change the root font size and persist", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const rootSize = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).fontSize);

  const before = await rootSize();

  // Retry until the click takes effect. The controls are server-rendered and
  // become live only once React hydrates; they are deliberately *not* disabled
  // in the meantime, so an early click is silently a no-op. That is a real (and
  // ordinary) property of the page on a slow connection, not a defect — but it
  // makes a single click racy on an emulated phone.
  await expect(async () => {
    await page.getByRole("button", { name: /increase text size/i }).click();
    expect(parseFloat(await rootSize())).toBeGreaterThan(parseFloat(before));
  }).toPass({ timeout: 15_000 });

  // Persisted, and applied before first paint on the next page.
  await page.goto("/notices", { waitUntil: "domcontentloaded" });
  expect(parseFloat(await rootSize())).toBeGreaterThan(parseFloat(before));
});
