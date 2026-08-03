# 03 — Content Model & Admin Panel Specification

Everything visible on the public site is admin-editable. There is **no hardcoded copy
and no hardcoded image** outside of legal boilerplate. That is the whole point of the
rebuild.

Admin lives at **`/nssadmin`** (same app, route group `(admin)`), mirroring the
`elsoc-website-next` convention of an obscured admin path.

---

## 1. Data model (Prisma)

```prisma
// ---------- Identity & security ----------
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String
  passwordHash  String
  role          Role      @default(CONTRIBUTOR)
  totpSecret    String?              // encrypted at rest
  totpEnabled   Boolean   @default(false)
  isActive      Boolean   @default(true)
  lastLoginAt   DateTime?
  createdAt     DateTime  @default(now())
  sessions      Session[]
  auditLogs     AuditLog[]
}
enum Role { SUPER_ADMIN PROGRAMME_OFFICER EDITOR CONTRIBUTOR }

model Session  { id String @id sessionToken String @unique userId String expires DateTime ip String? userAgent String? }
model AuditLog { id String @id @default(cuid()) userId String action String entity String entityId String? before Json? after Json? ip String? createdAt DateTime @default(now()) }

// ---------- Core content ----------
model Notice {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  summary     String?
  body        Json                     // TipTap doc
  category    NoticeCategory
  isPinned    Boolean  @default(false)
  status      Status   @default(DRAFT)
  publishAt   DateTime?
  expireAt    DateTime?
  attachments Attachment[]
  session     String?                  // "2025-26"
  createdById String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  @@index([status, publishAt])
}
enum NoticeCategory { GENERAL RECRUITMENT CAMP EVENT RESULT CIRCULAR URGENT }
enum Status { DRAFT SCHEDULED PUBLISHED ARCHIVED }

model Event {
  id            String   @id @default(cuid())
  title         String
  slug          String   @unique
  summary       String?
  body          Json
  wingId        String?
  startAt       DateTime
  endAt         DateTime?
  venue         String?
  isAllDay      Boolean  @default(false)
  registrationUrl String?
  registrationDeadline DateTime?
  coverMediaId  String?
  albumId       String?
  reportId      String?                // Document
  volunteersCount Int?
  beneficiaries Int?
  status        Status   @default(DRAFT)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  @@index([startAt])
}

model Wing {                            // programme vertical
  id String @id @default(cuid())
  name String            // Education, Health & Blood Donation, Environment, Swachhta…
  slug String  @unique
  icon String            // lucide key
  tagline String?
  body Json?
  order Int    @default(0)
  isActive Boolean @default(true)
}

model Person {
  id          String   @id @default(cuid())
  name        String
  role        PersonRole
  designation String?               // "Programme Officer, Unit II"
  department  String?
  session     String?               // "2025-26"
  unit        String?               // "Unit I" / "Unit II"
  rollNumber  String?
  email       String?
  phone       String?
  photoId     String?
  bio         String?
  order       Int      @default(0)
  isPublic    Boolean  @default(true)
  showContact Boolean  @default(false)   // privacy default: OFF
  createdAt   DateTime @default(now())
  @@index([role, session, order])
}
enum PersonRole { COORDINATOR PROGRAMME_OFFICER COUNCIL VOLUNTEER ALUMNI }

model Page {                            // About, Vision, Structure, statutory pages
  id String @id @default(cuid())
  slug String @unique
  title String
  blocks Json                          // block array — see §3
  seoTitle String?
  seoDescription String?
  isSystem Boolean @default(false)     // statutory pages: cannot be deleted
  status Status @default(PUBLISHED)
  updatedAt DateTime @updatedAt
}

// ---------- Media & documents ----------
model Media {
  id        String  @id @default(cuid())
  filename  String
  url       String
  width     Int?
  height    Int?
  mime      String
  bytes     Int
  alt       String                     // REQUIRED — enforced in UI and API
  caption   String?
  credit    String?
  blurhash  String?
  tags      String[]
  uploadedById String
  createdAt DateTime @default(now())
}

model Album {
  id String @id @default(cuid())
  title String
  slug String @unique
  date DateTime?
  description String?
  coverMediaId String?
  eventId String?
  items AlbumItem[]
  status Status @default(DRAFT)
}
model AlbumItem { id String @id albumId String mediaId String order Int @default(0) }

model Document {
  id String @id @default(cuid())
  title String
  category DocCategory
  year Int?
  fileUrl String
  bytes Int
  pages Int?
  status Status @default(PUBLISHED)
  createdAt DateTime @default(now())
}
enum DocCategory { ANNUAL_REPORT CAMP_REPORT CIRCULAR FORM CONSTITUTION MAGAZINE OTHER }

model Attachment { id String @id noticeId String? documentId String? title String fileUrl String bytes Int mime String }

// ---------- Site chrome ----------
model HeroSlide { id String @id mediaId String? headline String subhead String? ctaLabel String? ctaHref String? order Int isActive Boolean @default(true) }
model StatCounter { id String @id label String value Int suffix String? icon String? order Int isActive Boolean @default(true) }
model Achievement { id String @id title String description String? date DateTime? mediaId String? link String? order Int }
model ImportantLink { id String @id label String href String group String order Int }
model NavItem { id String @id label String href String? parentId String? order Int isActive Boolean @default(true) }
model SiteSetting { key String @id value Json updatedAt DateTime @updatedAt }
   // contact block, socials, footer columns, emergency strip, enrolment window,
   // visitor counter seed, maintenance mode

// ---------- Inbound ----------
model VolunteerApplication {
  id String @id @default(cuid())
  name String  rollNumber String  branch String  year Int
  email String  phone String  preferredWingId String?  motivation String?
  session String
  status AppStatus @default(NEW)
  notes String?
  createdAt DateTime @default(now())
}
enum AppStatus { NEW REVIEWED ACCEPTED REJECTED }

model FeedbackMessage { id String @id name String email String subject String? message String status AppStatus @default(NEW) ip String? createdAt DateTime @default(now()) }

// ---------- v2 (Phase 10) ----------
model ServiceHourEntry {
  id String @id @default(cuid())
  personId String  eventId String?
  activity String  hours Decimal  date DateTime
  status ApprovalStatus @default(PENDING)
  approvedById String?  approvedAt DateTime?  remarks String?
}
enum ApprovalStatus { PENDING APPROVED REJECTED }
```

---

## 2. Admin panel — screens

```
/nssadmin
  /login                    email + password → TOTP challenge
  /                         Dashboard: pending drafts, scheduled items, new applications,
                            new feedback, storage used, recent audit trail
  /notices                  list · filters · bulk publish/archive
  /notices/new  /[id]       editor: TipTap, category, pin, schedule, attachments, preview
  /events       /[id]       + linked album + report + registration settings
  /people                   grouped tabs: Coordinators | Officers | Council | Volunteers | Alumni
                            drag-to-reorder, session switcher, CSV import for volunteers
  /programmes               wings CRUD + reorder
  /gallery                  albums · drag-drop upload · per-image alt/caption editor
  /media                    media library: grid, search by tag/alt, usage-references,
                            "cannot delete: used in 3 places" guard
  /documents                reports/circulars/forms, year grouping
  /pages                    block editor for About/Vision/etc + statutory pages
  /home                     hero slides · stat counters · achievements · emergency strip
  /links                    important links + footer link groups
  /navigation               menu builder (drag tree)
  /inbox
    /applications           volunteer applications, status workflow, CSV export
    /feedback               contact/feedback messages
  /settings
    /general                site title, contact, socials, address, map embed
    /seo                    default meta, OG template, robots
    /users                  users & roles, force-TOTP, deactivate
    /audit                  full audit log, filterable
    /backup                 JSON export / import of all content
```

### Editor rules
- Every publish action is a **transition**, not a save: `DRAFT → SCHEDULED → PUBLISHED → ARCHIVED`.
- **Preview** renders the real public component in an iframe against draft data.
- **Alt text is required** to save any image — the form blocks, and so does the API.
- Uploads: client-side resize → server `sharp` → AVIF + WebP + original, max 5 MB image /
  20 MB PDF, MIME sniffed server-side (not trusted from the client).
- Autosave every 20s to a draft revision; last 10 revisions kept per entity, restorable.
- Scheduled publishing runs on a Vercel Cron / node cron hitting a signed endpoint.

### Roles
| Capability | SUPER_ADMIN | PROGRAMME_OFFICER | EDITOR | CONTRIBUTOR |
|---|---|---|---|---|
| Manage users, roles, settings, backup | ✅ | — | — | — |
| Publish / archive | ✅ | ✅ | ✅ | — |
| Create & edit own drafts | ✅ | ✅ | ✅ | ✅ |
| Edit others' drafts | ✅ | ✅ | ✅ | — |
| Delete media/documents | ✅ | ✅ | — | — |
| View inbox (applications, feedback) | ✅ | ✅ | — | — |
| View audit log | ✅ | ✅ | — | — |

---

## 3. Page block types (for `/pages`)

`richText` · `heading` · `imageWithCaption` · `twoColumn` · `statRow` · `timeline` ·
`accordionFaq` · `personGrid` · `documentList` · `callout` · `quote` · `embed` (video,
map — sandboxed allowlist) · `linkCards`.

Blocks are Zod-validated on write and render through a discriminated-union renderer,
so an unknown block type degrades to nothing instead of crashing the page.

---

## 4. Security posture

Matches the standard already set across the Dotasara properties:

- **TOTP mandatory** for every admin account. No SMS. Recovery codes issued once.
- Argon2id password hashing; minimum length 12; breach-list check on set.
- HttpOnly + Secure + SameSite=Lax session cookies, 8h idle / 24h absolute.
- Rate limits: login 5/15min/IP, public forms 3/hour/IP, upload 20/hour/user.
- Cloudflare Turnstile on `/join` and `/contact`.
- CSRF tokens on all mutating forms; all mutations via server actions with auth guard
  re-checked server-side (never trust the client route).
- Zod validation at every boundary: API input, form input, env, block JSON.
- Strict CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy` minimal.
- Uploads served from a separate origin/bucket path with `Content-Disposition: attachment`
  for non-image types; no SVG uploads (or sanitise with DOMPurify server-side).
- Audit log on every create/update/delete/publish/login, immutable, exportable.
- Nightly automated DB + media backup; documented restore drill.

---

## 5. Zero-service fallback

Same pattern as `elsoc-website-next`: if `DATABASE_URL` is absent or the DB is
unreachable, the public site falls back to `content/fallback/*.json` (checked in,
generated from the last successful seed/export) and renders a discreet
"content may be out of date" note in the footer. The site never shows a 500 to a
visitor because Postgres blipped. `/nssadmin` correctly refuses to load in that mode.
