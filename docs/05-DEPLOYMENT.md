# Deployment — draft

Status: **draft deployment only.** The site is feature-complete through Phase 8
but has not had a screen-reader pass, a Hindi translation, or a CERT-In audit.
Do not link it from `nith.ac.in` yet.

---

## Which host

**An institute VM (or any Docker host) — not Vercel, yet.**

This is not a preference, it is a constraint: `src/lib/media/storage.ts` has a
`local` driver only, which writes uploads to a persistent disk. On a serverless
host that filesystem is read-only and ephemeral, so every upload would fail. A
Vercel deploy needs a Blob or R2 driver written first — the interface is already
there, so it is one implementation, not a refactor.

---

## Deploy

```bash
cp .env.example .env.production
```

Fill in `.env.production`:

| Variable | Notes |
|---|---|
| `POSTGRES_PASSWORD` | Generate; never reuse the dev one |
| `NEXT_PUBLIC_SITE_URL` | The real public URL, e.g. `https://nss.nith.ac.in`. Baked in at build time — a change means a rebuild |
| `AUTH_SECRET` | `openssl rand -base64 32`. The admin panel refuses to start without it |

Then:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Apply migrations and create the first administrator:

```bash
docker compose -f docker-compose.prod.yml exec web node_modules/.bin/prisma migrate deploy
```

The account script needs a real terminal — it prompts for a password with echo
off, so it cannot be piped:

```bash
docker compose -f docker-compose.prod.yml exec web pnpm tsx scripts/create-admin.ts
```

Sign in at `/nssadmin`. You will be **required** to enrol an authenticator app
before anything else, and shown ten recovery codes exactly once.

---

## In front of it

The container listens on `127.0.0.1:3020` and is not exposed publicly by the
compose file. Put a TLS-terminating reverse proxy in front — Caddy, nginx, or
whatever the institute already runs.

**The app already sends HSTS with a two-year max-age and `preload`.** Serving it
over plain HTTP even once will pin browsers to HTTPS for that host. That is the
intent, but it means TLS must work before the first visitor arrives.

---

## Backups — set this up on day one

```bash
docker compose -f docker-compose.prod.yml exec web pnpm db:backup
```

Dumps Postgres **and** the uploads tree. A database dump on its own restores a
site whose every photograph and PDF 404s.

The restore drill has been performed once locally and passed on all 12 tables.
**Run it again on the server after the first real backup** — a backup nobody has
restored is a hypothesis:

```bash
pnpm db:restore:drill
```

Schedule the backup nightly (cron or a systemd timer) and copy the output
directory off the machine. A backup that lives only on the server it protects is
not a backup.

---

## Before going public

Known gaps, in the order they will matter:

1. **Screen-reader pass** — NVDA and VoiceOver. Automated gates cover roughly a
   third of accessibility issues; the accessibility statement says so and does
   not claim full conformance.
2. **Hindi** — the language toggle is inert. GIGW expects bilingual.
3. **CERT-In / STQC Safe-to-Host audit** — long lead time, start early. Raise the
   `script-src 'unsafe-inline'` decision with them up front (see
   `next.config.ts`); it is the finding they will reach for, and the reasoning is
   already written down.
4. **Real content** — the site ships with fixture data and zero photographs. The
   NSS office enters real notices, people and wings through the admin panel, and
   uploads the first real photographs.
5. **Analytics and uptime monitoring** — if analytics is added, it must be added
   to `connect-src` in the CSP explicitly, never by widening it to `*`.
