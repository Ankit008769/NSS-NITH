# 02 — Information Architecture & Page Specs

IA synthesised from **nss.gov.in** (parent org sections), **nith.ac.in** (institute
conventions: Announcements / Achievements / Upcoming Events / Gallery / Rules & Reports /
Important Links) and peer NSS units at **IIT Hyderabad** (About · Events · Team ·
eVidyadaan · FAQs · NSS Constitution · Magazine · **Hours Portal**) and **IIT Kanpur**
(Home · About · Events · Our Volunteers by session).

The one genuinely good idea worth stealing from a peer: IIT Hyderabad's **service-hours
portal**. NSS enrolment requires 120 hours/year (240 over two years); a volunteer-hours
ledger is the feature that makes this site *useful* rather than decorative.

---

## 1. Sitemap

```
/                               Home
/about
  /about/nss                    What is NSS (national) — motto, logo, badge, history
  /about/unit                   NSS at NIT Hamirpur — units, strength, since
  /about/vision-mission         Vision, mission, objectives
  /about/structure              Organisational structure (Ministry → University → Unit)
  /about/constitution           NSS constitution / manual (document viewer)
/people
  /people/coordinators          Programme Coordinator & Programme Officers
  /people/council               Student council / office bearers  (?session=2025-26)
  /people/volunteers            Volunteer directory              (?session=&unit=)
  /people/alumni                Former officers & notable alumni
/programmes
  /programmes                   All wings/verticals grid
  /programmes/[wing]            e.g. education, health-blood-donation, environment,
                                swachhta, disaster-relief, digital-literacy,
                                women-empowerment, community-outreach
  /programmes/regular           Regular activities (year-round, 120 hrs)
  /programmes/special-camping   Special Camping Programme (7-day residential camp)
/events
  /events                       Upcoming + past, filter by wing / year
  /events/[slug]                Event page: brief, schedule, venue, report, gallery, register
/notices
  /notices                      Announcements & circulars, pinned + NEW badge, PDF chips
  /notices/[slug]
/gallery
  /gallery                      Albums grid
  /gallery/[album]              Lightbox album
  /gallery/videos               Video wall (with transcripts — see doc 04)
/reports                        Annual reports, camp reports, circulars, forms/formats
/achievements                   Awards, recognitions, volunteer of the year, media coverage
/join                           Enrolment: eligibility, benefits, hours requirement, form
/hours                          Volunteer service-hours portal (login) — v2, see Phase 10
/faqs
/contact                        Office, officers, map, feedback form
/search
/archive                        Time-based archive of notices & events (GIGW requirement)

# Mandatory statutory pages (GIGW 3.0 — see doc 04)
/accessibility-statement
/website-policies               Privacy · Copyright · Hyperlinking · Terms of use
/disclaimer
/help
/sitemap
/feedback
```

---

## 2. Primary navigation (mega-menu)

| Menu | Contents |
|---|---|
| **About** | About NSS · NSS at NITH · Vision & Mission · Organisational Structure · NSS Constitution |
| **People** | Programme Coordinator & Officers · Student Council · Volunteer Directory · Alumni |
| **Programmes** | Wings grid (8 tiles with icons) · Regular Activities · Special Camping |
| **Events** | Upcoming · Past Events · Event Calendar |
| **Media** | Photo Gallery · Videos · Achievements · Media Coverage |
| **Resources** | Annual Reports · Camp Reports · Circulars · Forms & Formats · FAQs |
| **Join NSS** | *(highlighted red CTA button, not a dropdown)* |

Utility bar (above nav): search · `A- A A+` · contrast · EN/हिं.

---

## 3. Home page — section order

Deliberately notice-first, not hero-first. Government/institutional users arrive
looking for a specific notice or date, not for a brand experience.

1. **Emergency/urgent strip** *(conditional)* — red, dismissible, admin-controlled.
2. **Hero carousel** — 1–5 admin slides. Ships as `<MediaSlot>` placeholders with
   headline + CTA overlay on a navy scrim. Auto-advance **off** by default (a11y);
   manual controls, pause button, keyboard operable.
3. **Motto band** — "NOT ME BUT YOU" with the Konark wheel mark. Thin gold rule.
4. **Two-column workhorse row** *(the most important block on the page)*
   - Left: **Announcements** — latest 6, date · title · NEW badge · PDF chip, "View all"
   - Right: **Upcoming Events** — next 4, date-block + title + venue
5. **Impact counters** — Volunteers · Service hours · Camps held · Blood units ·
   Villages adopted. Values editable in admin; tabular numerals.
6. **Our Wings** — 8 programme tiles, icon + name + one-line.
7. **About NSS at NITH** — 3 short paragraphs + portrait `<MediaSlot>` + "Read more".
8. **Recent activity gallery** — 8-image masonry of placeholders → album links.
9. **Achievements strip** — 3 recognition cards.
10. **Join NSS** — full-width navy CTA band, eligibility summary + button.
11. **From the Programme Officer's desk** — quote + officer card *(optional block)*.
12. **Important links** — NSS national portal, Ministry of Youth Affairs & Sports,
    MyBharat, NITH, MyGov, Swachh Bharat (institute convention — see nith.ac.in).

---

## 4. Key page specs

### `/notices` — Announcements
The workhorse page. Table-density list, not cards.
- Row: date (fixed 96px column) · category chip · title link · `NEW` badge (≤14 days) ·
  attachment chips (`PDF · 240 KB`)
- Filters: category, session/year, free-text
- Pinned items float to top with a left navy rule
- Pagination 20/page, `?page=` URL-driven, server-rendered (crawlable)
- RSS at `/notices/rss.xml`

### `/events/[slug]`
Title · date/time · venue · wing chip · registration button (if open + before deadline) ·
description (rich text) · schedule table · organisers · report PDF · linked gallery album ·
"Share" · structured data (`schema.org/Event`).

### `/people/*`
Officer card: photo slot (1:1) · name · designation · department · email (obfuscated) ·
phone (optional) · profile link. Grouped by role, ordered by explicit `order` field.
Volunteer directory: sortable/filterable table by session, unit, branch — with an
admin toggle to hide contact details publicly (privacy default: **hidden**).

### `/programmes/[wing]`
Wing hero · description · objectives · flagship activities list · linked events ·
linked gallery album · impact numbers for that wing.

### `/join`
Eligibility · what you commit to (120 hours/year, 240 over 2 years, one Special Camp) ·
what you get (certificate, credits, recognition) · enrolment window banner ·
registration form (name, roll, branch, year, phone, email, preferred wing, consent) →
lands in admin inbox. Turnstile + rate limit.

---

## 5. Cross-cutting

- **Breadcrumbs** on every page except Home.
- **"Last updated"** stamp on every content page, driven by `updatedAt`.
- **Search** — Postgres full-text across notices, events, pages, documents, people.
- **Archive** — `/archive?year=&type=` satisfies the GIGW content-archival requirement.
- **Structured data** — `Organization`, `Event`, `Article`, `BreadcrumbList`.
- **OG images** — generated per notice/event via `next/og` using the navy+wheel template,
  so shared links look official even with no photograph uploaded.
