# NSS NIT Hamirpur — Website Rebuild: Master Plan

**Repo:** forked from `Ankit008769/NSS-NIT-Hamirpur-Website` → `ronakdotasara/NSS-NIT-Hamirpur-Website`
**Local:** `~/Documents/GitHub/nss-nith-website`
**Status of the fork:** contains only `.gitattributes` and a single `index (2).html`.
It is **not used as a reference in any form** — no markup, no styles, no copy, no layout.
Complete rebuild.

**Goal:** a React-based NSS NIT Hamirpur site with a full admin panel so announcements,
events, people, gallery, documents and site settings are managed without touching code.
Ships with **zero photographs** — every image slot is a placeholder until the NSS office
uploads real media through the admin panel.

Companion docs:
- [`05-DEPLOYMENT.md`](05-DEPLOYMENT.md) — how to deploy the draft, and what must happen before it goes public
- [`01-RESEARCH-AND-DESIGN-SYSTEM.md`](01-RESEARCH-AND-DESIGN-SYSTEM.md) — reference sites inspected, fonts, colour tokens
- [`02-INFORMATION-ARCHITECTURE.md`](02-INFORMATION-ARCHITECTURE.md) — sitemap, nav, page specs
- [`03-CONTENT-MODEL-AND-ADMIN.md`](03-CONTENT-MODEL-AND-ADMIN.md) — Prisma schema, admin screens, roles, security
- [`04-ACCESSIBILITY-AND-COMPLIANCE.md`](04-ACCESSIBILITY-AND-COMPLIANCE.md) — GIGW 3.0 + WCAG 2.1 AA

---

## Stack (as built)

> **Note on the framework version.** `create-next-app@latest` installed **Next.js
> 16.2.12**, not 15. v16 is a breaking release: Turbopack is the default bundler for
> both dev and build, `params`/`searchParams`/`cookies()`/`headers()` are
> **Promises with no synchronous fallback**, `middleware.ts` is renamed to
> `proxy.ts` (Node runtime only, no edge), `revalidateTag` now takes a cacheLife
> profile as a second argument, `next lint` is removed (ESLint runs directly), and
> the `next/image` defaults changed (`qualities` defaults to `[75]`,
> `minimumCacheTTL` to 4h, `images.domains` deprecated). PPR is now opt-in via
> `cacheComponents`. The code is written against v16 throughout; the bundled docs in
> `node_modules/next/dist/docs/` are the reference.

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16.2.12, App Router, TypeScript** | Server-rendered notices/events are crawlable and fast on poor campus connections; same family as `elsoc-website-next` |
| Styling | **Tailwind CSS v4** over a CSS-custom-property token layer | Tokens in doc 01 are the contract; Tailwind is just the ergonomic surface |
| Public UI | Hand-built components | An off-the-shelf kit would make an institutional site look like a SaaS landing page |
| Admin UI | **shadcn/ui** | Tables, dialogs, forms — no reason to hand-roll |
| DB | **PostgreSQL + Prisma** (Neon/Supabase in prod, Docker locally) | Relational content with real relations; full-text search built in |
| Auth | **Auth.js v5**, credentials + **mandatory TOTP** (`otplib`), Argon2id | Matches the security bar already set across the other properties |
| Media | `sharp` → AVIF/WebP; local disk in dev, **Vercel Blob or Cloudflare R2** in prod | |
| Rich text | **TipTap** (JSON, not HTML) | Safe to render, easy to version |
| Validation | **Zod** at every boundary | Per project rules |
| i18n | **next-intl** (EN + हिंदी UI) | GIGW multilingual requirement |
| Tests | Vitest (unit) · Playwright (e2e + `@axe-core/playwright`) · Lighthouse CI | |
| Hosting | Vercel (or Docker on an institute VM — the app stays portable) | |

**Conventions:** dev port **3020** (3000/3001/3002/3010 are taken by other projects),
admin at **`/nssadmin`**, files under 500 lines, nothing in the repo root except config.

---

## Phase 0 — Foundation ✅ *done*

- [x] Scaffold Next.js 16 + TS + Tailwind v4 in `~/Documents/GitHub/nss-nith-website`
- [x] Strict `tsconfig` (`noUncheckedIndexedAccess`, `noUnusedLocals`, …)
- [x] ESLint: jsx-a11y rules as errors, a rule banning bare `outline-none`, no `any`
- [x] `next.config.ts`: security headers, image formats/qualities
- [x] `.env.example` + `src/lib/env.ts` — env parsed and validated with Zod at boot
- [x] Prettier, `pnpm verify` (lint · typecheck · contrast)
- [x] Wire `origin` to the fork; CI workflow (`.github/workflows/ci.yml` — static,
      accessibility, Lighthouse)
- [ ] Husky pre-commit + secret scan

## Phase 1 — Design system & app shell ✅ *done*

- [x] Token layer from doc 01 as CSS custom properties → Tailwind v4 `@theme inline`
- [x] High-contrast mode as a palette override, so every utility follows it
- [x] Text resize (A− / A / A+) by scaling the root font-size; everything sized in rem
- [x] `next/font` self-hosting: Noto Serif (headings) + Noto Sans (body)
- [x] `scripts/check-contrast.ts` — parses the real CSS and asserts 18 AA pairs,
      including *ceilings* on the two tokens that must never become text colours
- [x] Primitives: Button, Badge, Card, Callout, SectionHeading, Breadcrumb,
      PageHeader, DateBlock, PdfChip, EmptyState
- [x] `<MediaSlot>` — aspect-ratio placeholder with a **required** `alt` prop
- [x] Shell: affiliation bar → utility bar → masthead lockup → sticky mega-menu →
      footer with statutory links and the last-updated stamp
- [x] Print stylesheet
- [ ] `/kitchen-sink` dev route showing every primitive

## Phase 2 — Public site, static ✅ *done*

Every route from doc 02, built against **typed fixtures** in `src/content/fixtures.ts`
(TS modules rather than JSON — type-safe with no runtime parse; Phase 3's export
script generates `content/fallback/*.json` from the database).

- [x] Home — hero carousel, motto band, notices + events, counters, wings, about,
      gallery, achievements, join CTA, important links
- [x] `/about/*` (5), `/people/*` (4), `/programmes` + `[wing]` + regular + camping
- [x] `/events` + `[slug]`, `/notices` + `[slug]`, `/gallery` + `[album]` + videos
- [x] `/reports`, `/achievements`, `/join`, `/faqs`, `/contact`, `/search`, `/archive`
- [x] Statutory pages (doc 04 §2), custom 404 and error boundary
- [x] Responsive verified at 320 · 768 · 1280 — no horizontal overflow
- [ ] `next/og` share-image template (navy + Konark wheel)

**Verified:** 37 routes return 200/404 as expected, each with a unique `<title>` and
exactly one `<h1>`; no dangling ARIA references; no sub-24px tap targets in nav,
header or footer; production build green.

## Phase 3 — Data layer ✅ *done*

> **Note on Prisma.** `prisma init` installed **Prisma 7**, which is also a breaking
> release: the generator is `prisma-client` (not `prisma-client-js`) with a
> **mandatory `output`** path, the datasource URL moved out of `schema.prisma`
> into **`prisma.config.ts`**, and SQL access now **requires a driver adapter**
> (`@prisma/adapter-pg` + `pg`) because there is no Rust query engine any more.
> Prisma also installs its own agent skills into `.agents/skills/` — those are the
> authoritative reference.

- [x] Prisma schema (doc 03 §1) + first migration (`20260803023012_init`)
- [x] Local Postgres via Docker Compose — **host port 5433**, since 5432 is usually taken
- [x] Repository layer (`src/server/repos/*`) — the only place Prisma is imported,
      every getter wrapped in React `cache()` so a page of event cards is one query
- [x] Zero-service fallback: `content/fallback/site-content.json`, Zod-validated on
      read, chosen by a single per-request liveness probe so the footer notice and the
      repositories can never disagree
- [x] `scripts/seed.ts` — loads the Phase 2 fixtures into Postgres; refuses to run
      against a non-local database without `SEED_ALLOW_REMOTE=1`
- [x] `scripts/export-fallback.ts` — regenerates the snapshot, reusing the repositories'
      own query fragments and mappers so drafts cannot leak into it
- [x] All 22 page/component fixture imports repointed at the repository layer

**Verified:** with Postgres **up**, every page renders from the database and the build
pre-renders all SSG routes from it. With Postgres **stopped**, all pages still return
200 with full content and the footer shows a dated staleness notice. On restart the
notice disappears and reads resume from the database.

Deliberate deviation from doc 03 §1: `Media.url` is **nullable**. A Media row is a
media *slot* — mandatory alt text, file optional — which is exactly the "ships with zero
photographs, uploads come later" workflow, encoded in the schema instead of left to
editors to remember.

## Phase 4 — Admin core ✅ *core done*

> **Deviation from the stack table: Auth.js was not used.** Its credentials
> provider is a single-step exchange and does not model "password → separate TOTP
> challenge → session", which doc 03 §4 mandates. Sessions are issued directly
> against the `Session` / `RecoveryCode` models that were designed for exactly
> that. No OAuth or token-exchange is involved — this is cookie sessions over
> Argon2id and TOTP using standard primitives, and it avoids a beta dependency on
> the security-critical path.

- [x] Route groups: `(site)` keeps the public chrome, `(admin)` opts out of it
- [x] Argon2id (OWASP baseline params), **mandatory TOTP**, single-use recovery codes
- [x] TOTP **replay protection** — otplib's `afterTimeStep`, so an observed code
      cannot be reused inside its own 30-second window
- [x] Sessions: 256-bit token, only its SHA-256 stored, 8h idle / 24h absolute
- [x] DB-backed login throttling (per account *and* per IP), constant-time login
      that runs a real Argon2 verify even for unknown accounts
- [x] `requireUser()` for pages and `requireActor()` inside **every** action —
      Next's own docs say render-time gating is not a security boundary
- [x] Audit log on every mutation and auth event, with secret redaction
- [x] `/nssadmin` shell, dashboard, audit viewer, inbox
- [x] Media library: `sharp` → AVIF + WebP, EXIF stripped (village photographs
      routinely carry GPS), SVG refused, **alt text required at the API**, upload
      via a Route Handler to escape the 1 MB server-action body cap
- [x] CRUD: **Notices**, **Events**, **People** — Zod-validated, audited, with
      targeted `revalidatePath` so publishing actually reaches the public page
- [x] Draft → Published → Archived transitions; slugs freeze once published
- [x] `scripts/create-admin.ts` — TTY password prompt, no echo, no shell history

**Verified end to end in the browser:** password → forced TOTP enrolment (QR
generated locally; the seed never leaves the server) → recovery codes shown once
→ dashboard. Returning login via TOTP also verified. A draft is invisible
publicly (list *and* direct URL 404); publishing puts it on `/notices`, its own
page and the home page. Signed out, all ten admin routes 307 to the login page
and the upload endpoint returns 401.

### Not yet done in Phase 4 — carried into Phase 5
- TipTap rich text. Notice/event bodies are blank-line-separated paragraphs
  today; the schema and repository codec already anticipate the swap.
- Revision history and autosave.
- User management UI (accounts are created by `scripts/create-admin.ts`).
- Media deletion (usage counts are shown; the guarded delete is not built).
- Wings CRUD, gallery/album and document management, CSV volunteer import,
  inbox status workflow (the inbox is read-only).

## Phase 5 — Admin, remaining surfaces ✅ *mostly done*

- [x] **Photographs now actually appear.** `MediaSlot` had always promised an
      optional `media` prop "when Phase 4 lands"; it never got one, so uploads
      reached the database and no public page ever showed them. The slot now
      renders the real image and `url`/`width`/`height` are threaded through the
      repository layer. `Album.coverMediaId` likewise had no relation behind it —
      the chosen cover could not be read back — so that was added too.
- [x] Six declarative collections (wings, hero slides, stat counters,
      achievements, FAQs, important links) behind **one** field-descriptor-driven
      list, form and action set, each with its own *typed* Prisma adapter. See
      `src/server/admin/collections/types.ts` for why.
- [x] Gallery albums: multi-upload, per-image alt text and caption, up/down
      reordering, cover selection. Ordering is buttons, not drag — drag ordering
      is unusable by keyboard and screen reader without building this anyway.
- [x] Documents: PDF upload validated on **magic bytes**, not filename or
      Content-Type; served `Content-Disposition: attachment` under a `sandbox`
      CSP, because a PDF is active content and this is our own origin.
- [x] Page block editor (doc 03 §3) over a **closed** block vocabulary —
      heading/paragraph/list/callout/definitions. Deliberately not rich text:
      pasting from Word is how government sites acquire inline styles, skipped
      heading levels and unreadable contrast. `isSystem` pages cannot be renamed,
      unpublished or deleted.
- [x] Settings (contact, socials, enrolment, emergency strip) over the
      `SiteSetting` key/JSON store, each key declared with a schema, defaults and
      a field list. A malformed row falls back to defaults rather than 500-ing a
      public page. **The emergency strip is wired and live site-wide.**
- [x] Inbox: status workflow, internal notes, CSV export. Export is audited with
      a row count, and every cell is guarded against **CSV formula injection** —
      a volunteer's free-text answer beginning `=` would otherwise execute when
      the officer opens the file in Excel.
- [x] Users & roles: create, role change, deactivate (kills sessions
      immediately), password reset, authenticator reset. Refuses to let an
      administrator remove their own access or demote the last super admin.
- [x] Guarded media delete: refuses while the image is referenced and names what
      is using it; "Empty this slot" clears the file but keeps the slot and its
      alt text.

### Still open — carried into Phase 6
- **Public pages are not yet reading `Page` records.** The editor and the
  renderer (`components/content/page-blocks.tsx`) both exist and are tested, but
  `/about/*`, `/website-policies`, `/disclaimer` and
  `/accessibility-statement` still render hard-coded content. Swapping them over
  and seeding the system pages is the remaining step.
- `contact` and `socials` settings save but the footer and contact page still
  read `lib/site-config.ts`.
- Navigation menu builder and footer groups (the `NavItem` model is unused).
- TipTap, revision history, JSON backup/restore, CSV volunteer import.

**Done when:** nothing on the public site requires a code change to update.
*Not there yet* — the statutory and About pages are the remaining gap.

## Phase 6 — Wire-up & dynamic behaviour ✅

- [x] **The Phase 5 gap is closed.** `/about/vision-mission`, `/disclaimer` and
      `/website-policies` now render `Page` records through `PageBlocks`, seeded
      from the text that was previously hard-coded (`pnpm db:seed:pages`,
      idempotent — it never overwrites an edit). Pages ride the snapshot too, so
      the statutory pages still serve with the database stopped. **Verified by
      actually stopping Postgres.**
- [x] Contact details and social links resolve settings *over*
      `lib/site-config.ts` rather than replacing it — a cleared field means "not
      set", never an empty footer. Empty socials are omitted, not rendered dead.
- [x] A closed inline subset for page text: `**bold**` and `[label](/path)`, with
      an href allow-list (internal, https, mailto, tel). `javascript:`, `data:`
      and protocol-relative URLs are rendered as plain text. The statutory pages
      genuinely need emphasis and a link to the feedback form; free HTML was not
      an acceptable way to get them.
- [x] Postgres full-text search across notices, events, pages, documents, people
      and wings — one ranked `UNION`, GIN expression indexes, and
      `websearch_to_tsquery` so that `O'Brien` or `a & b !!! ((` return results
      instead of a 500. Page bodies are searched via `jsonb_to_tsvector` over the
      block JSON, so heading and paragraph text is findable without the index
      knowing the block schema.
- [x] Filters and pagination as server-rendered URL state on notices (category,
      session) and events (upcoming/past, wing). Out-of-range `?page=` clamps.
- [x] `sitemap.xml` (56 URLs, no admin routes), `robots.txt`, RSS at `/feed.xml`,
      and JSON-LD for Organization, Article and Event. JSON-LD is serialised with
      `<` escaped — **verified against a notice titled `</script><script>…`**.
- [x] The footer's GIGW "last updated" stamp now reads `MAX(updatedAt)` across
      published content instead of a build-time constant, as `site-meta.ts` had
      always said it should.

### Scheduled publishing needs no cron — verified, not assumed
The plan called for "scheduled-publish cron on a signed endpoint". It is not
needed and was deliberately not built: the public queries already filter on
`publishAt <= now()` and `expireAt > now()`, so a notice reveals and expires on
its own. Confirmed with three fixtures (future-dated, expired, live): the
future-dated and expired ones were absent from the list, **404 on their own
URLs**, and absent from the feed and sitemap, while the live one showed
everywhere. Adding a cron would have created a moving part with no work to do.

The one real consequence: the zero-service **snapshot** is exported at deploy
time, so a notice scheduled after the last export will not appear in the
fallback. That is inherent to the snapshot design, not something a cron fixes —
re-export (`pnpm db:export`) when scheduling far ahead.

## Phase 7 — Accessibility & GIGW *(in progress)*

- [x] **Automated gates: 99 Playwright tests, wired into CI** (`.github/workflows/ci.yml`).
      axe-core (WCAG 2.0/2.1 A + AA) over 17 templates in both themes plus the
      sign-in page; keyboard journeys; reflow at 320px and 200% zoom; target size.
      They run against a **production build** — dev injects devtools markup that
      shows up as violations and stray focusable elements.
- [x] **doc 04 §1 audited row by row** against the built site, with a status
      column distinguishing "gated", "implemented but not gated" and "claimed but
      not true".
- [x] **Accessibility statement rewritten from measured results**, including a
      Known Limitations section. It explicitly does **not** claim full
      conformance, because no screen-reader pass has been done.
- [ ] `next-intl` EN/हिं UI translation; `hi` content fields exposed in the CMS
- [ ] Manual NVDA + VoiceOver pass; fix and re-verify — **cannot be automated;
      needs a person with the software**

### What the gates found (all fixed)
1. **`bg-red-500` + white text was 4.29:1**, below AA — on the "Join NSS" buttons
   and the category badge. The token is literally commented *"BRAND ACCENT —
   fills only"*, and `red-600` is commented *"TEXT-SAFE"*; the components used
   the wrong one. **The existing contrast script passed it**, because it checks
   tokens in isolation and never saw the combination. axe checks real usage.
2. **The skip link was no longer first.** The Phase 5 emergency strip renders
   above the header, so its link took first focus. Moved to the layout.
3. **`<ul>` containing `<article>`** on the events and wing pages — `EventCard`
   renders an `<article>` and was not wrapped in `<li>`.
4. **Links in body text relied on colour alone** (`hover:underline` only helps
   once you are already hovering). Fixed globally in CSS so it also covers
   CMS-authored content.
5. **Targets below 44px**: carousel controls (36×36), carousel dots (10×24),
   the accessibility controls themselves (32px — the controls most likely to be
   used by people who need large targets), footer links (29px), and list-row
   title links (26px).
6. **The public videos page asserted** that the admin panel blocks video without
   a transcript. There is no video upload at all, so nothing was being blocked.
   Wording corrected to future tense.

## Phase 8 — Performance, SEO & security hardening *(in progress)*

- [x] **Security headers incl. CSP**, verified by 6 gates in `tests/e2e/security.spec.ts`
      — header presence, no external origin anywhere in the policy, admin `no-store`
      / `no-referrer` / `noindex`, and **zero CSP violations on all 17 templates**.
- [x] **`pnpm audit` clean.** All four advisories (1 moderate, 3 high) were
      transitive through `next@16.2.12`, which bundles `postcss@8.4.31` and
      `sharp@0.34.5`. 16.2.12 is the latest release, so `pnpm.overrides` pins the
      patched versions; build and all 139 tests pass against them.
- [x] **Route-level bundle budget** (`pnpm check:bundle`, wired into CI) — gzipped,
      because that is what crosses the wire. Currently 299 KB JS / 69 KB largest
      chunk / 9.7 KB CSS, all within budget.
- [x] **Backup + restore drill, actually performed.** `pnpm db:backup` dumps
      Postgres *and* the uploads tree — a database dump alone restores a site
      whose every photograph 404s. `pnpm db:restore:drill` restores into a scratch
      database and diffs row counts against live. **Drill passed: all 12 tables
      matched.**
- [x] **Deployable draft**: `output: "standalone"`, multi-stage `Dockerfile`
      (non-root, healthcheck, no source in the runtime image),
      `docker-compose.prod.yml`, and [`05-DEPLOYMENT.md`](05-DEPLOYMENT.md).
- [x] Lighthouse mobile ≥ 90 Perf, ≥ 95 A11y; CLS ≈ 0 — **done and gated in CI.**
      Measured 0.95–0.97 Perf, 1.00 A11y, CLS 0, LCP 2.7–3.0s across six templates.
      Getting there meant cutting page weight 783 → ~330 KiB: variable fonts,
      dropping the `latin-ext` subset (348 KiB for one macron in a *comment*),
      and removing the inert Hindi toggle (98 KiB of Devanagari for a dead control).
- [ ] Load-test the notices page — **not done**

### On `script-src 'unsafe-inline'` — a decision, not an oversight
Nonces and static generation are mutually exclusive: Next can only stamp a
per-request nonce onto pages it renders per request, and this site prerenders 33
routes whose inline hydration payloads are baked at build time. A nonce would
have meant reading `headers()` in the root layout, turning **every** page dynamic
— the wrong call for a content site on poor campus connections. It was tried,
measured, and reverted; 29 `○` + 4 `●` routes stay prerendered.

Compensating controls: no third-party origin anywhere in the policy, `object-src
'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, a CMS
that cannot emit script, and uploads that are re-encoded with SVG refused.
**Raise this with the CERT-In / STQC auditor in Phase 9** rather than letting them
find it.

### Fonts are the largest asset, and there is no free win
877 KB across 16 files. All three weights are genuinely used (`font-medium` 88×,
`font-semibold` 137×, `font-bold` 18×) and `latin-ext` is needed for the
diacritics in transliterated names such as *Sanchālan*. Dropping `font-bold` for
`font-semibold` would save ~2 files but is a typography decision for the design
owner, not a unilateral one.

## Phase 9 — Launch *(~1 day + institute lead time)*

- [ ] Staging deploy; NSS office UAT with 3 real notices and 1 real event
- [ ] Content migration: the office enters real people, wings, documents; real photos
      uploaded through the admin panel (first time any photograph enters the project)
- [ ] Analytics (privacy-respecting — Plausible/Umami), uptime monitoring
- [ ] CERT-In/STQC **Safe-to-Host** audit before linking from `nith.ac.in` *(long lead time — start this during Phase 7)*
- [ ] Domain / subdomain decision with NITH IT cell
- [ ] Handover: 2-page admin manual + a short screen recording for the NSS office

## Phase 10 — v2 candidates *(not scheduled)*

Volunteer **service-hours portal** (120 hrs/yr, 240 over 2 years — approval workflow,
per-volunteer ledger, certificate generation), volunteer login, e-certificates with QR
verification, camp attendance, annual-report auto-generation from event data, NSS magazine
reader, WhatsApp/email notice broadcast.

---

## Estimate

**≈ 13–16 working days** of focused build to end of Phase 9, excluding institute lead
times (safe-to-host audit, domain approval) and excluding the NSS office's content entry.

---

## Decisions to confirm before Phase 1

1. **Hosting** — Vercel + Neon (fast, free-tier viable) *vs* a NITH-hosted VM (institute
   policy may require `nith.ac.in` infrastructure). This changes the media-storage and
   deploy design, nothing else.
2. **Domain** — `nssnith.in` style independent domain, or a `nith.ac.in` subdomain
   (needs the IT cell, slower, but far more credible).
3. **Hindi** — bilingual UI only (planned), or bilingual content too (an ongoing
   editorial commitment for the office).
4. **Service-hours portal** — Phase 10 as planned, or pull it into scope now? It is the
   single most useful feature and also the biggest one.
5. **Approval** — does the NSS Programme Coordinator need to sign off on the design
   direction before Phase 2? Cheaper to ask now than after 3 days of page building.
