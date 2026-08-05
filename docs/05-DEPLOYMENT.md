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

### Interim: Railway

Until the institute VM exists, **Railway** is the temporary host. It was chosen
because it provides a **persistent volume**, which is the whole point: the
existing `Dockerfile` and `MEDIA_DRIVER=local` run unchanged, so nothing written
for Railway is thrown away. Moving to the college server later is the same image
with different environment variables.

Config lives in `railway.toml`.

---

## Deploy to Railway (temporary)

Install the CLI. **Do not paste your token into a shared terminal or a chat** —
export it in your own shell:

```bash
brew install railway
```

```bash
export RAILWAY_TOKEN=...
```

```bash
railway link
```

### 1. Postgres

```bash
railway add --database postgres
```

Railway injects `DATABASE_URL` into the service — nothing to copy by hand.

### 2. The uploads volume

In the Railway dashboard, add a **Volume** to the web service mounted at:

```
/app/var/uploads
```

Not optional. Without it, uploads survive until the next deploy and then vanish
— while the database still references them, so every image 404s. This volume is
as important as the database.

### 3. Variables

```bash
railway variables --set "AUTH_SECRET=$(openssl rand -base64 32)" --set "MEDIA_DRIVER=local" --set "NODE_ENV=production"
```

Generate a **fresh** `AUTH_SECRET` for this environment; never reuse the local
development value, because it encrypts the stored TOTP secrets.

`NEXT_PUBLIC_SITE_URL` is **baked in at build time** (see the `ARG` in the
Dockerfile), so it must be set before the first build, and the service must be
**rebuilt** — not merely restarted — if the domain changes later:

```bash
railway variables --set "NEXT_PUBLIC_SITE_URL=https://<your-app>.up.railway.app"
```

### 4. Deploy, migrate, create an admin

```bash
railway up
```

```bash
railway run pnpm prisma migrate deploy
```

```bash
railway run pnpm db:seed:pages
```

The admin script prompts for a password with echo off, so it needs a real
terminal:

```bash
railway run pnpm tsx scripts/create-admin.ts
```

First sign-in forces authenticator enrolment and shows ten recovery codes once.

### 5. Verify

```bash
curl -sI https://<your-app>.up.railway.app/ | head -1
```

Then sign in at `/nssadmin/login` and **upload one photograph**. That single test
proves the volume is mounted correctly, which is the thing most likely to be
wrong.

### Known limits of this setup

- **One replica.** The uploads volume is read-write and cannot be shared across
  instances; `railway.toml` pins `numReplicas = 1`. Scaling out needs the
  Blob/R2 driver first.
- **Free tiers sleep.** A cold start makes the first visit slow — fine for
  internal review, poor for a demo to the NSS office.
- **Back up before you rely on it.** `pnpm db:backup` covers Postgres *and* the
  uploads volume. Run it before any migration.

---

## Deploy (institute VM)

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
