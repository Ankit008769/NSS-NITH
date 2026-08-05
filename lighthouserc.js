/**
 * Lighthouse CI budgets, run against a production build (`pnpm build && pnpm start`)
 * on a handful of representative public templates — never the admin panel, which
 * is behind auth and isn't what a search-engine or a slow-connection visitor sees.
 *
 * Mobile emulation only: this site's real audience is a phone on a campus or
 * village network, not a desktop on fibre. Desktop numbers are always better and
 * would hide the budget that actually matters here.
 */
module.exports = {
  ci: {
    collect: {
      // Reuses the same production build the Playwright a11y gates run
      // against, on the same port, so there is one build to keep in sync.
      startServerCommand: "pnpm start --port 3100",
      startServerReadyPattern: "Ready in",
      startServerReadyTimeout: 60_000,
      url: [
        "http://127.0.0.1:3100/",
        "http://127.0.0.1:3100/notices",
        "http://127.0.0.1:3100/notices/sample-blood-donation-notice",
        "http://127.0.0.1:3100/events",
        "http://127.0.0.1:3100/gallery",
        "http://127.0.0.1:3100/reports",
      ],
      numberOfRuns: 3,
      settings: {
        formFactor: "mobile",
        screenEmulation: {
          mobile: true,
          width: 360,
          height: 640,
          deviceScaleFactor: 2,
          disabled: false,
        },
        throttlingMethod: "simulate",
        // A "slow 4G" profile — closer to a campus hostel connection than
        // Lighthouse's own default, which assumes broadband.
        throttling: {
          rttMs: 150,
          throughputKbps: 1_500,
          cpuSlowdownMultiplier: 4,
        },
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.9 }],
        "categories:seo": ["error", { minScore: 0.9 }],

        // CLS "≈ 0": MediaSlot always reserves its aspect-ratio box before an
        // image lands, so a real regression here means something skipped that
        // contract — a fixed non-zero ceiling would just hide it.
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 3500 }],
        "total-blocking-time": ["error", { maxNumericValue: 300 }],
      },
    },
    upload: {
      target: "temporary-public-storage",
    },
  },
};
