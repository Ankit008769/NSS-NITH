import { defineConfig, devices } from "@playwright/test";

/**
 * Accessibility and behaviour gates.
 *
 * These run against a **production build**, not the dev server: dev injects the
 * Next devtools overlay and error indicators into the DOM, and those show up as
 * axe violations and as stray focusable elements in a keyboard journey. Testing
 * dev output means testing something no visitor will ever load.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? [["github"], ["list"]] : [["list"]],
  timeout: 45_000,

  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
  },

  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // A real small-viewport run rather than only an emulated resize, because
    // reflow bugs at 320px tend to come from layout, not from width alone.
    { name: "mobile", use: { ...devices["Pixel 5"] } },
  ],

  webServer: {
    command: "pnpm build && pnpm start --port 3100",
    url: "http://127.0.0.1:3100",
    // Locally this reuses a server that is already up, which is fast but means a
    // run can test a *stale* build — that cost me a confusing "failure then pass"
    // once already. If a result looks wrong, kill the server on 3100 and re-run.
    // CI always builds fresh.
    reuseExistingServer: !process.env["CI"],
    timeout: 240_000,
    stdout: "pipe",
  },
});
