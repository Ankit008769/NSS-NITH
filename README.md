# NSS NIT Hamirpur — website

Website and administration panel for the **National Service Scheme** unit of the
National Institute of Technology Hamirpur.

A complete rebuild in React. The forked repository's single HTML file is not used as a
reference in any form.

## Running it

```bash
pnpm install
pnpm dev
```

Dev server: <http://localhost:3020>

```bash
pnpm verify   # lint + typecheck + colour-contrast gate
pnpm build    # production build
```

## Two things that are unusual on purpose

**The site ships with zero photographs.** Every image position renders `<MediaSlot>` —
an aspect-ratio placeholder with a **required** `alt` prop, so an image cannot reach
production without alternative text and the layout does not shift when the real
photograph is uploaded later through the admin panel.

**The colour palette is measured, not chosen.** The tokens come from computed styles
read off nss.gov.in, india.gov.in and nith.ac.in. `pnpm check:contrast` parses
`globals.css` directly and asserts 18 WCAG pairs, including *ceilings* on the two
tokens that must never be used as text colours. The check fails the build if the
palette regresses.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Zod.
Postgres + Prisma, Auth.js with mandatory TOTP, and the `/nssadmin` panel land in
Phases 3–5.

> Next.js 16 is a breaking release relative to 15 — Turbopack by default, async-only
> `params`/`searchParams`, `middleware` → `proxy`, `next lint` removed. The bundled
> docs in `node_modules/next/dist/docs/` are the reference.

## Documentation

| Doc | Contents |
|---|---|
| [`docs/00-PLAN.md`](docs/00-PLAN.md) | Phased plan, stack rationale, open decisions |
| [`docs/01-RESEARCH-AND-DESIGN-SYSTEM.md`](docs/01-RESEARCH-AND-DESIGN-SYSTEM.md) | Reference sites inspected, fonts, colour tokens, contrast table |
| [`docs/02-INFORMATION-ARCHITECTURE.md`](docs/02-INFORMATION-ARCHITECTURE.md) | Sitemap, navigation, page specs |
| [`docs/03-CONTENT-MODEL-AND-ADMIN.md`](docs/03-CONTENT-MODEL-AND-ADMIN.md) | Prisma schema, admin screens, roles, security posture |
| [`docs/04-ACCESSIBILITY-AND-COMPLIANCE.md`](docs/04-ACCESSIBILITY-AND-COMPLIANCE.md) | GIGW 3.0 + WCAG 2.1 AA checklist and how it is verified |

## Status

Phases 0–2 are complete: the full public site is built and browsable on placeholder
content. Phase 3 (Postgres + Prisma) is next, then the admin panel.

All placeholder content is marked as such in `src/content/fixtures.ts`. Office-bearer
names read "To be added" rather than plausible invented names — this site represents a
real organisation and fabricated people must not be able to ship.
