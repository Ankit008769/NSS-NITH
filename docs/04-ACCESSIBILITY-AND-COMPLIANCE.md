# 04 — Accessibility & GIGW 3.0 Compliance

The site is affiliated with NIT Hamirpur (an Institute of National Importance) and with
the Ministry of Youth Affairs & Sports. It should be built to the same bar as a
government site, because functionally it is one.

**Target: GIGW 3.0 + WCAG 2.1 Level AA.**

GIGW 3.0 (Guidelines for Indian Government Websites and Apps, NIC with CERT-In and
STQC) defines **88 mandatory checkpoints** across four domains — **Quality,
Accessibility, Cybersecurity, Lifecycle Management** — and mandates conformity with
**WCAG 2.1 Level AA**.
Reference: <https://guidelines.india.gov.in/>

---

## 1. Accessibility features shipped in the shell

**Status column added in Phase 7, from measured results.** ✅ = covered by an
automated gate that fails the build; ☑️ = implemented and manually confirmed but
not gated; ⚠️ = claimed here but *not* actually true yet.

| Feature | Implementation | Status |
|---|---|---|
| Skip to main content | First focusable element; visible on focus. **Moved out of the header in Phase 7** — the emergency strip renders above it and was taking first focus | ✅ |
| Text resize `A- A A+` | Scales the root `font-size` token (100 / 112.5 / 125%); persisted in `localStorage`; layout uses `rem` everywhere so nothing breaks | ✅ |
| High-contrast mode | `[data-contrast="high"]` token override — pure black/white + yellow focus; persisted | ✅ axe runs against this theme too |
| Language toggle EN / हिंदी | `next-intl`, `/hi` route prefix, `lang` attribute set correctly per route | ⚠️ **not built.** The toggle is inert; the site is English only. Stated as a limitation on the public accessibility statement |
| Keyboard operability | Every interactive element reachable and operable; mega-menu, carousel, lightbox and drawer all have proper key handling and focus traps | ✅ skip link, focus ring, notice journey, drawer + Escape + focus return |
| Visible focus | 2px navy ring + 2px offset. `outline: none` is banned by an ESLint rule | ✅ every interactive element on the home page is checked |
| Semantic landmarks | `header` / `nav` / `main` / `aside` / `footer`, one `h1` per page, ordered heading levels | ✅ axe. Phase 7 fixed a `<ul>` containing `<article>` on the events and wing pages |
| Alt text | Required at upload; enforced at the API, not just the form. Decorative images use `alt=""` explicitly | ☑️ verified by direct API probe in Phase 5 |
| Captions / transcripts | `transcript` field exists on the Media model | ⚠️ **no enforcement, because video upload does not exist.** The public videos page previously asserted the admin panel blocked untranscribed video; that wording was corrected in Phase 7 |
| Colour independence | No information conveyed by colour alone — the `NEW` badge carries text. Body-text links are underlined by a global rule so they do not depend on colour | ✅ axe `link-in-text-block` |
| Motion | `prefers-reduced-motion` disables carousel autoplay and all transitions | ☑️ implemented; not gated |
| Forms | Every input labelled; errors announced via `role="alert"`; error text names the field and the fix | ✅ axe covers the join, feedback and sign-in forms |
| Tables | `caption`, `scope` on headers; wide tables scroll inside their own container rather than pushing the page sideways | ✅ axe + reflow |
| Touch targets | **44px minimum height for controls; 24px (WCAG 2.5.8 AA) for text links.** The blanket 44×44 claim was not achievable for short words in a stacked footer list, and 2.5.8's spacing exception covers them | ✅ Phase 7 enlarged the carousel controls, dots, a11y controls, footer links and list-row links |
| Page titles | Unique and descriptive per route | ☑️ |
| Zoom | Usable at 200% and at 320px viewport width without horizontal scroll | ✅ every template, both viewports |

---

## 2. Mandatory pages (do not ship without these)

- `/accessibility-statement` — conformance level, features, known limitations, contact
- `/website-policies` — Privacy Policy · Copyright Policy · Hyperlinking Policy · Terms of Use
- `/disclaimer`
- `/help` — how to use the site, supported browsers, plugins for PDF/screen readers
- `/sitemap` — human-readable, plus `sitemap.xml`
- `/feedback` — working feedback form routed to the admin inbox
- `/archive` — archival of time-sensitive content (notices, events)
- `/contact` — with a named Web Information Manager

Footer must carry: **Last Updated** date, visitor counter, "Content owned and maintained
by NSS, NIT Hamirpur", and the policy links. These are marked `isSystem` in the CMS so
an editor cannot delete them.

---

## 3. Quality & lifecycle

- **Web Information Manager** — a named Programme Officer, recorded in site settings and
  shown on `/contact`. GIGW assigns accountability to a person, not a team.
- **Content review cycle** — every content item carries `updatedAt`; the admin dashboard
  surfaces anything unreviewed for >12 months.
- **Broken-link check** — scheduled crawl, report to the dashboard.
- **Content archival policy** — documented in `/website-policies`, implemented by
  `Status.ARCHIVED` + `/archive`.
- **No dead ends** — custom 404 with search and top links; custom 500.

---

## 4. Cybersecurity (CERT-In chapter)

Full posture is in doc 03 §4. GIGW-specific items:

- Security audit and a **"Safe to Host"** certificate from a CERT-In/STQC-empanelled
  auditor **before** the site is linked from `nith.ac.in`. Budget calendar time for this.
- OWASP Top 10 review; dependency scanning in CI (`npm audit`, Dependabot).
- HTTPS only, HSTS preload, TLS 1.2+.
- No credentials or secrets in the repo; `.env` gitignored; secrets in the host's vault.
- Logging and monitoring with retention; incident contact published.

---

## 5. How compliance is verified (automated, in CI)

| Check | Tool | Gate |
|---|---|---|
| Axe accessibility scan on every route | `@axe-core/playwright` | zero serious/critical violations |
| Keyboard-only journey (home → notice → PDF) | Playwright | must pass |
| Colour contrast of the token palette | `scripts/check-contrast.ts` | AA ratios asserted |
| Lighthouse (Perf / A11y / SEO / Best practices) | Lighthouse CI | A11y ≥ 95, Perf ≥ 90 mobile |
| HTML validity | `html-validate` | no errors |
| Broken links | `linkinator` | none internal |
| Headers / CSP | custom Playwright assertion | required headers present |

Plus one **manual** pass per release: NVDA (Windows) and VoiceOver (macOS/iOS) on the
home page, a notice page, and the enrolment form. Automated tools catch roughly a third
of real accessibility problems; the manual pass is not optional.

---

## 6. Explicitly out of scope for v1

- Full Hindi *content* translation — the **UI** is bilingual from Phase 7; translating
  every notice is an editorial commitment for the NSS office, not an engineering task.
  The CMS carries `hi` fields so it can happen incrementally.
- Sign-language video, audio descriptions.
- Aadhaar / DigiLocker API integration (GIGW mentions it; not applicable here).
