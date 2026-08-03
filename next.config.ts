import type { NextConfig } from "next";

/**
 * Content-Security-Policy.
 *
 * **On `script-src 'unsafe-inline'` — a deliberate, documented trade, not an
 * oversight.** A nonce-based policy is stronger, but nonces and static
 * generation are mutually exclusive: Next can only stamp a per-request nonce
 * onto pages it renders per request. This site prerenders 89 pages whose inline
 * hydration payloads (`self.__next_f.push(...)`) are baked at build time and
 * differ per page, so they can be allowed by neither a nonce nor a hash.
 * Obtaining a nonce would mean reading `headers()` in the root layout, which
 * turns every page dynamic — the wrong call for a content site read over poor
 * campus connections.
 *
 * The compensating controls are what actually matter here:
 *   - no third-party origin is permitted anywhere — no CDN, no analytics, no
 *     external fonts; everything is same-origin
 *   - `object-src 'none'` and `base-uri 'self'` close the two classic bypasses
 *   - `form-action 'self'` stops an injected form posting credentials elsewhere
 *   - `frame-ancestors 'none'` blocks clickjacking
 *   - the CMS cannot emit script: page content is a closed block vocabulary and
 *     inline links pass an href allow-list (components/content/inline-text.tsx)
 *   - uploads are re-encoded by sharp, SVG is refused, and PDFs are served
 *     `Content-Disposition: attachment` under their own `sandbox` CSP
 *
 * **Raise this with the CERT-In / STQC auditor in Phase 9** rather than letting
 * them find it. Switching to nonces is a small change here plus accepting
 * dynamic rendering, if they require it.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  // Next injects unnonced inline <style> for streamed CSS and next/font emits
  // inline @font-face — both break under a stricter style-src.
  "style-src 'self' 'unsafe-inline'",
  // data: for inline SVG icons and the recovery-code download; blob: for
  // client-side image previews before upload.
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // Analytics in Phase 9 must be added here explicitly, never by widening to '*'.
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

/**
 * Security headers. GIGW 3.0 carries a CERT-In cybersecurity chapter; these are the
 * baseline response headers an auditor will look for.
 * See docs/04-ACCESSIBILITY-AND-COMPLIANCE.md §4.
 */
const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Redundant with frame-ancestors for modern browsers; kept because auditors
  // and older scanners still look for it.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Isolates this origin from cross-origin popups and embeds.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Traced standalone server for the container image: it copies only the files
  // actually reachable, so the runtime image carries no dev dependencies and no
  // source. Required by the Dockerfile.
  output: "standalone",

  // Type errors must fail the build. `next build` no longer lints in v16,
  // so `pnpm verify` runs ESLint separately in CI.
  typescript: { ignoreBuildErrors: false },

  images: {
    // No remote image hosts yet. When media storage is chosen (Vercel Blob / R2),
    // add its hostname here — `images.domains` is deprecated in v16.
    remotePatterns: [],
    formats: ["image/avif", "image/webp"],
    // v16 defaults `qualities` to [75]; we allow a higher tier for document scans
    // and certificate images where text legibility matters.
    qualities: [60, 75, 90],
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Admin pages hold personal data — volunteer roll numbers, phone
        // numbers, the audit trail. NSS office machines are shared, so a page
        // left in the back/forward cache is reachable by the next person at the
        // keyboard after the previous one has signed out.
        source: "/nssadmin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0, must-revalidate" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },
};

export default nextConfig;
