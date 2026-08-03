# 01 — Reference Research & Design System

Source of truth for theme, typography and tokens. Everything below is derived from
**live inspection of computed styles** on reputed NSS / Government of India / institute
sites (August 2026), not invented.

---

## 1. Sites inspected

| Site | Role | Body font | Signature colours (measured) |
|---|---|---|---|
| [nss.gov.in](https://nss.gov.in) — National Service Scheme, Ministry of Youth Affairs & Sports | The parent organisation. Canonical NSS branding. | `Open Sans`, 14px | Navy `#303983`, blue `#2849DB`, red `#E53624` |
| [india.gov.in](https://www.india.gov.in) — National Portal of India (Portal 2.0) | Current best-practice GoI design system | `Noto Sans`, 16px | Red `#E31E2E`, ink `#374151`, borders `#CBD5E0`, surfaces `#EDF2F7` / `#FAFAFA` |
| [nith.ac.in](https://nith.ac.in) — NIT Hamirpur | Parent institute — we must visually belong to it | `Arial`, 14px | Maroon `#640F12`, gold/khaki `#BBB689`, deep navy `#02263C` |
| [nss.iith.ac.in](https://nss.iith.ac.in) — NSS IIT Hyderabad | Peer NSS unit — IA reference | `Roboto`, 16px | Generic bootstrap blue (weak branding — do not copy) |
| [iitk.ac.in/nss](https://www.iitk.ac.in/nss/) — NSS IIT Kanpur | Peer NSS unit — IA reference | — | — |

### What we take from each
- **nss.gov.in** → the *brand colours* (navy + red). These are the official NSS badge
  colours and are non-negotiable identity.
- **india.gov.in** → the *typeface, type scale, neutral ramp and accessibility furniture*.
  It is the most modern, most accessible Indian government site and the safest pattern
  to imitate. 16px base, Noto Sans, restrained neutrals, utility bar.
- **nith.ac.in** → *institutional affiliation cues only* (maroon + gold). Its actual
  layout is dated (14px Arial, table-era density) — we take the colours, not the craft.
- **Peer NSS units** → information architecture and feature ideas (see doc 02).

### What we deliberately reject
- 14px base text (nss.gov.in, nith.ac.in) — fails modern readability expectations.
- Bootstrap-default blue `#007BFF` (nss.iith.ac.in) — no identity.
- Decorative gradients, glassmorphism, large playful radii. This is a government-affiliated
  institutional site: it should read as **credible, calm, dense with real information**.
- The forked `index (2).html` — **not used as a reference at all**, by explicit instruction.

---

## 2. Brand foundation

**Motto:** `NOT ME BUT YOU` — set in the masthead lockup.

**Emblem:** NSS logo, based on the giant *Rath* wheel of the **Konark Sun Temple**.
The eight bars represent the 24 hours of a day; the wheel signifies the cycle of
creation, preservation and release.

**Official badge colours and their meaning** (used to justify the palette):
- **Red** — the volunteer, "full of young blood… lively, active, energetic".
- **Navy blue** — the cosmos, of which NSS is a tiny part, ready to contribute.

So: **navy carries the site; red is the spark.** Never the reverse.

---

## 3. Typography

Self-hosted via `next/font/google` — no external CDN request (perf + GIGW-friendly).

| Role | Family | Why |
|---|---|---|
| Display / headings | **Noto Serif** | Institutional gravitas. Serif headings read as "official record", which suits notices, reports and annual documents. Has a matching `Noto Serif Devanagari`. |
| Body / UI | **Noto Sans** | Exactly what india.gov.in 2.0 uses. Widest script coverage in existence — Hindi ships without a second family. |
| Hindi | **Noto Sans Devanagari** / **Noto Serif Devanagari** | Drop-in siblings, identical metrics feel. |
| Numerals in tables/counters | Noto Sans + `font-variant-numeric: tabular-nums` | Statistics columns must align. |

**No third typeface.** Two families, one script pair.

### Type scale (base 16px, 1.25 ratio, clamped for fluid)

```
--fs-display  clamp(2.00rem, 1.6rem + 1.6vw, 2.75rem)   /* 32 → 44 */
--fs-h1       clamp(1.75rem, 1.5rem + 1.0vw, 2.25rem)   /* 28 → 36 */
--fs-h2       clamp(1.375rem, 1.25rem + 0.6vw, 1.75rem) /* 22 → 28 */
--fs-h3       1.25rem   /* 20 */
--fs-h4       1.125rem  /* 18 */
--fs-body     1rem      /* 16  — never smaller for prose */
--fs-sm       0.875rem  /* 14  — metadata, captions only */
--fs-xs       0.8125rem /* 13  — legal/footer only */

--lh-tight    1.25   /* headings */
--lh-body     1.65   /* prose — generous, gov content is long */
--measure     68ch   /* max prose line length */
```

Heading weights: 600 (Noto Serif SemiBold). Body 400, emphasis 600. **No 300/light weights** —
they fail contrast at small sizes and read cheap on projectors.

---

## 4. Colour tokens

```css
:root {
  /* ---- NSS Navy — primary. Anchored on nss.gov.in #303983 ---- */
  --navy-950: #0C1030;
  --navy-900: #12183F;
  --navy-800: #1D2559;
  --navy-700: #262F6E;
  --navy-600: #303983;   /* BRAND PRIMARY */
  --navy-500: #414CA5;
  --navy-300: #9AA2D4;
  --navy-100: #E7E9F5;
  --navy-050: #F4F5FB;

  /* ---- NSS Red — accent. Anchored on nss.gov.in #E53624 ---- */
  --red-800:  #8E1B0C;
  --red-700:  #A6210F;
  --red-600:  #C42D18;   /* TEXT-SAFE red — use this for any red text */
  --red-500:  #E53624;   /* BRAND ACCENT — fills, badges, rules, icons ≥24px */
  --red-100:  #FDE7E3;

  /* ---- NIT Hamirpur — institutional affiliation only ---- */
  --maroon-700: #4A0B0D;
  --maroon-600: #640F12;  /* institute tie-in: top affiliation bar, section rules */
  --gold-500:   #BBB689;  /* institute gold — thin rules, dividers, never text */
  --gold-100:   #F1EFE3;

  /* ---- Neutrals — india.gov.in ramp ---- */
  --ink-900: #111827;   /* headings */
  --ink-700: #374151;   /* body text */
  --ink-500: #697077;   /* muted / metadata */
  --ink-300: #CBD5E0;   /* borders */
  --ink-100: #EDF2F7;   /* subtle surface */
  --ink-050: #FAFAFA;   /* page tint */
  --paper:   #FFFFFF;

  /* ---- Semantic ---- */
  --success: #146C43;
  --warning: #B45309;
  --danger:  var(--red-600);
  --info:    var(--navy-600);

  /* ---- Focus — mandatory, never removed ---- */
  --focus-ring: 0 0 0 2px var(--paper), 0 0 0 4px var(--navy-600);
}
```

### Contrast rules (WCAG 2.1 AA — enforced, not aspirational)

Ratios below are **computed by `scripts/check-contrast.ts`**, which parses the `:root`
block of `globals.css` directly — so this table cannot drift from the shipped palette.

| Pair | Ratio | Verdict |
|---|---|---|
| `--ink-900` on white | 17.74:1 | ✅ headings |
| `--navy-600` on white | 10.30:1 | ✅ any size — links, primary text |
| `--ink-700` on white | 10.31:1 | ✅ body default |
| `--ink-700` on `--ink-050` | 9.88:1 | ✅ body on page tint |
| `--ink-500` on white | 5.02:1 | ✅ ≥16px only — metadata |
| `--red-600` on white | 5.62:1 | ✅ text allowed |
| `--red-500` on white | 4.30:1 | ❌ **text forbidden**. Fills, ≥24px icons, 3px rules only |
| white on `--navy-600` | 10.30:1 | ✅ primary button |
| white on `--navy-900` | 17.10:1 | ✅ footer |
| white on `--maroon-600` | 12.97:1 | ✅ affiliation bar |
| white on `--red-500` | 4.30:1 | ✅ ≥18.66px bold only (badge text) |
| `--gold-500` on white | 2.07:1 | ❌ **decorative rules only, never text or icons** |

The script also asserts a **ceiling** on `--red-500` and `--gold-500`: if either ever
climbs past 4.5:1 the check fails, because that would mean someone darkened a token
this document describes as non-text without updating the usage doctrine. Run it with
`pnpm check:contrast`; CI runs it as part of `pnpm verify`.

### Usage doctrine
- **Navy** — masthead, primary buttons, links, active nav, footer. It is the site.
- **Red** — one job at a time: "NEW" notice badge, active-tab underline, single primary
  CTA per view, urgent notice strip. If red appears three times in a viewport, it is wrong.
- **Maroon + Gold** — *only* the top affiliation bar (NITH emblem + "National Institute
  of Technology Hamirpur") and hairline section rules. This says "we belong to the
  institute" without competing with NSS identity.
- **Neutrals** — everything else. Content is on white; the page tint is `--ink-050`.

---

## 5. Layout & components

```
--container:   1200px   /* content */
--shell:       1440px   /* full-bleed shell */
--space-unit:  4px      /* all spacing is a multiple: 4 8 12 16 24 32 48 64 96 */
--radius-sm:   4px
--radius:      6px      /* cards, buttons — restrained, institutional */
--radius-lg:   8px      /* max. no 16px+ pill cards */
--border:      1px solid var(--ink-300);
--shadow-card: 0 1px 2px rgba(17,24,39,.06);   /* barely there */
--shadow-menu: 0 8px 24px rgba(17,24,39,.12);  /* overlays only */
```

**Page chrome (the government pattern, adopted deliberately):**

1. **Affiliation bar** (maroon, 32px) — Govt of India / Ministry of Youth Affairs & Sports ·
   NIT Hamirpur · skip-to-content link (first focusable element).
2. **Utility bar** (navy-050, 36px) — `A- A A+` text resize · high-contrast toggle ·
   `English / हिंदी` · search · social icons.
3. **Masthead** (white, ~96px) — NSS Konark-wheel emblem + wordmark lockup:
   *"National Service Scheme"* / *"NIT Hamirpur"* / motto rule *"NOT ME BUT YOU"*,
   with the NITH emblem right-aligned.
4. **Primary nav** (navy-600 bar, sticky) — mega-menu on ≥1024px, full-screen drawer below.
5. **Content**.
6. **Footer** (navy-900) — 4 link columns, contact block, mandatory policy links,
   *Last updated: <date>* and visitor counter (government convention).

**Components (public site) — hand-built, no UI kit.** A kit would make it look like
every other SaaS landing page; institutional sites need their own furniture:
notice list rows, event cards, officer cards, stat counters, document rows, album grid,
breadcrumb, pagination, tabbed archive, PDF chips with size + page count.

**Admin panel** — `shadcn/ui` is fine and preferred there. Nobody needs bespoke tables.

**Motion** — 150–200ms `ease-out`, opacity + 4px translate only. Full stop under
`prefers-reduced-motion: reduce`. No parallax, no scroll-jacking, no counters that
animate on every scroll.

---

## 6. Images — the placeholder contract

Per instruction: **the site ships with zero photographs.** Every image slot renders
`<MediaSlot>`:

- correct `aspect-ratio` box so layout never shifts when a real photo lands later
- `--ink-100` fill, centred Konark-wheel line mark at 12% opacity
- caption line showing the *intended* subject, e.g. "Special Camping — Day 3"
- `alt` is a **required prop**; the component fails typecheck without it
- one component, one swap: the admin panel later writes a `mediaId` and the slot
  renders the real asset with `next/image`, AVIF/WebP, `sizes`, blur placeholder

No stock photography, no AI imagery, no coloured gradient blocks pretending to be photos.

---

## 7. Dark mode

**Out of scope for v1.** Government/institutional sites are consumed as documents and
printed; a light-only site with a genuine **high-contrast mode** (black on white,
yellow-on-black variant) serves accessibility far better than a fashionable dark theme.
Tokens are already CSS custom properties, so a `[data-theme]` layer can be added later
without touching components.

---

## 8. Print

`print.css` is a deliverable, not an afterthought — notices, reports and camp
certificates get printed. Hide chrome, force black text, expand link URLs, page-break
control on headings, show the last-updated stamp.
