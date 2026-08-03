import { expect, test } from "@playwright/test";

import { PUBLIC_ROUTES } from "./routes";

/**
 * Security headers, and — more usefully — proof that the CSP does not break the
 * pages it protects.
 *
 * A policy nobody checks at runtime tends to be either too loose to help or
 * quietly breaking a feature nobody has clicked yet. These load real pages and
 * fail on any CSP violation the browser reports.
 */

const REQUIRED_HEADERS: Record<string, RegExp> = {
  "content-security-policy": /default-src 'self'/,
  "x-content-type-options": /^nosniff$/,
  "x-frame-options": /^DENY$/,
  "referrer-policy": /strict-origin-when-cross-origin/,
  "strict-transport-security": /max-age=\d{7,}/,
  "cross-origin-opener-policy": /same-origin/,
};

test("public responses carry the security headers", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();

  const missing: string[] = [];
  for (const [name, pattern] of Object.entries(REQUIRED_HEADERS)) {
    const value = headers[name];
    if (!value || !pattern.test(value)) {
      missing.push(`${name}: ${value ?? "(absent)"}`);
    }
  }

  expect(missing, `header problems:\n${missing.join("\n")}`).toEqual([]);
});

test("the CSP forbids third-party origins and the classic bypasses", async ({
  request,
}) => {
  const csp = (await request.get("/")).headers()["content-security-policy"] ?? "";

  // These are the directives an auditor checks first, and the ones most often
  // quietly widened during a deadline.
  expect(csp, "object-src must be none").toContain("object-src 'none'");
  expect(csp, "base-uri must be self").toContain("base-uri 'self'");
  expect(csp, "form-action must be self").toContain("form-action 'self'");
  expect(csp, "frame-ancestors must be none").toContain("frame-ancestors 'none'");
  expect(csp, "connect-src must not be widened").toContain("connect-src 'self'");
  // No external host may appear anywhere in the policy.
  expect(csp, `unexpected external origin in CSP: ${csp}`).not.toMatch(
    /https?:\/\/(?!$)/,
  );
});

test("admin responses are not cached and not indexed", async ({ request }) => {
  const headers = (await request.get("/nssadmin/login")).headers();

  // Shared NSS office machines: an authenticated page left in the back/forward
  // cache is readable by whoever sits down next.
  expect(headers["cache-control"]).toContain("no-store");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  expect(headers["x-robots-tag"]).toContain("noindex");
});

for (const route of PUBLIC_ROUTES) {
  test(`no CSP violations: ${route.name}`, async ({ page }) => {
    const violations: string[] = [];

    // Chromium reports blocked resources as console errors mentioning the
    // directive that blocked them.
    page.on("console", (message) => {
      const text = message.text();
      if (/Content Security Policy|Refused to (load|execute|apply|connect)/i.test(text)) {
        violations.push(text.slice(0, 200));
      }
    });

    await page.goto(route.path, { waitUntil: "networkidle" });

    expect(
      violations,
      `${route.path} triggered CSP violations:\n${violations.join("\n")}`,
    ).toEqual([]);
  });
}
