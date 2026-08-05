import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { PUBLIC_ROUTES } from "./routes";

/**
 * axe-core over every distinct public layout, in both the default and the
 * high-contrast theme.
 *
 * Automated testing catches roughly a third of WCAG issues — it is a floor, not
 * a conformance claim. The accessibility statement says so explicitly rather
 * than implying that a green run means the site is accessible.
 */

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

for (const route of PUBLIC_ROUTES) {
  test(`axe: ${route.name}`, async ({ page }) => {
    await page.goto(route.path, { waitUntil: "domcontentloaded" });

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();

    // Report every violation, with the offending markup, rather than only the
    // first — fixing them one test-run at a time is needlessly slow.
    const summary = results.violations
      .map(
        (v) =>
          `\n[${v.impact ?? "unknown"}] ${v.id}: ${v.help}\n` +
          v.nodes
            .slice(0, 3)
            .map((n) => `    ${n.target.join(" ")}\n    ${n.html.slice(0, 160)}`)
            .join("\n"),
      )
      .join("\n");

    expect(results.violations, `axe violations on ${route.path}:${summary}`).toEqual([]);
  });
}

test("axe: high-contrast theme", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  // Set through the real control rather than by stamping the attribute, so the
  // test also proves the toggle applies the theme.
  //
  // Polled rather than clicked once: `domcontentloaded` fires before React
  // hydrates, so a single click can land on a not-yet-live button and be
  // swallowed. That made this intermittently fail in the full parallel run
  // while passing in isolation. Re-clicking until the attribute flips is
  // deterministic without hiding a genuinely broken toggle — if the control
  // never works, this still fails.
  const toggle = page.getByRole("button", { name: /high contrast/i });
  await expect
    .poll(
      async () => {
        await toggle.click();
        return page.locator("html").getAttribute("data-contrast");
      },
      { timeout: 10_000, message: "high-contrast toggle never applied the theme" },
    )
    .toBe("high");

  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    results.violations,
    `high-contrast violations: ${results.violations.map((v) => v.id).join(", ")}`,
  ).toEqual([]);
});

test("axe: admin login page", async ({ page }) => {
  // The admin panel is staff-facing but still has to be operable — a Programme
  // Officer using a screen reader has to be able to sign in.
  await page.goto("/nssadmin/login", { waitUntil: "domcontentloaded" });

  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    results.violations,
    `login violations: ${results.violations.map((v) => v.id).join(", ")}`,
  ).toEqual([]);
});
