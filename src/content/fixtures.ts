/**
 * PLACEHOLDER CONTENT — now the seed corpus.
 *
 * As of Phase 3 no page imports this module. It is the input to
 * `scripts/seed.ts`, which loads it into Postgres; the running site reads
 * through src/server/repos/. Editing this file changes what `pnpm db:seed`
 * produces, not what the live site shows.
 *
 * Every value here exists so the pages can be laid out, reviewed and accessibility-
 * tested before real content arrives. None of it is real. In particular:
 *
 *   - No photographs. Media is described, never supplied (see MediaSlot).
 *   - No invented people. Office-bearer names read "To be added" because this site
 *     represents a real organisation and fabricated names must not be able to ship.
 *   - Notices and events use generic NSS programme names with placeholder dates.
 *   - Attachment hrefs point at `#` — no fake PDFs.
 *
 * Phase 9 is when the NSS office replaces all of it with real content through
 * /nssadmin.
 */

import type {
  Achievement,
  Album,
  DocumentItem,
  EventItem,
  Faq,
  HeroSlide,
  Notice,
  Person,
  StatCounter,
  Wing,
} from "./types";

export const heroSlides: HeroSlide[] = [
  {
    headline: "Not me, but you",
    subhead:
      "The National Service Scheme unit of NIT Hamirpur — students volunteering in the villages, schools and hospitals around the campus.",
    ctaLabel: "Join NSS",
    ctaHref: "/join",
    media: { alt: "Volunteers at a village outreach programme", label: "Hero slide 1" },
  },
  {
    headline: "Special Camping Programme",
    subhead:
      "Seven days in an adopted village — surveys, sanitation drives, health camps and adult literacy sessions.",
    ctaLabel: "About Special Camping",
    ctaHref: "/programmes/special-camping",
    media: { alt: "Special camping group photograph", label: "Hero slide 2" },
  },
  {
    headline: "Blood donation drives",
    subhead:
      "Our volunteers run regular donation camps with the regional hospital through the year.",
    ctaLabel: "See our programmes",
    ctaHref: "/programmes",
    media: { alt: "Blood donation camp on campus", label: "Hero slide 3" },
  },
];

export const stats: StatCounter[] = [
  {
    label: "Enrolled volunteers",
    value: 0,
    iconPath: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  },
  {
    label: "Service hours logged",
    value: 0,
    iconPath: "M12 6v6l4 2M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Z",
  },
  {
    label: "Special camps held",
    value: 0,
    iconPath: "m3 20 9-16 9 16H3Z",
  },
  {
    label: "Blood units collected",
    value: 0,
    iconPath: "M12 2s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
  },
  {
    label: "Villages adopted",
    value: 0,
    iconPath: "M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6",
  },
];

export const wings: Wing[] = [
  {
    slug: "education",
    name: "Education & Literacy",
    tagline: "Teaching in the schools around campus",
    description: [
      "Volunteers run regular teaching sessions at government schools near the institute, covering mathematics, science and English for students preparing for board examinations.",
      "The wing also runs adult literacy sessions during the annual special camping programme.",
    ],
    objectives: [
      "Weekly teaching sessions at partner government schools",
      "Examination preparation support for Class X and XII students",
      "Adult literacy work during special camping",
      "Book and stationery collection drives",
    ],
    iconPath: "M12 3 2 8l10 5 10-5-10-5ZM4 12v5c0 1.5 3.6 3 8 3s8-1.5 8-3v-5",
  },
  {
    slug: "health-blood-donation",
    name: "Health & Blood Donation",
    tagline: "Camps, drives and awareness",
    description: [
      "The wing organises blood donation camps in partnership with the regional hospital, along with health check-up camps in adopted villages.",
      "It also runs awareness sessions on communicable disease, nutrition and first aid.",
    ],
    objectives: [
      "Blood donation camps through the academic year",
      "Health check-up camps in adopted villages",
      "First-aid and CPR training for volunteers",
      "Awareness drives on nutrition and hygiene",
    ],
    iconPath: "M12 2s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
  },
  {
    slug: "environment",
    name: "Environment & Plantation",
    tagline: "Plantation, conservation and waste",
    description: [
      "Plantation drives on campus and in surrounding villages, plus segregation and composting work aimed at reducing what the campus sends to landfill.",
    ],
    objectives: [
      "Annual plantation drives with survival tracking",
      "Waste segregation and composting on campus",
      "Water conservation awareness",
      "Clean-up drives at local water bodies",
    ],
    iconPath: "M12 22V12M12 12C12 7 8 3 3 3c0 5 4 9 9 9ZM12 12c0-5 4-9 9-9 0 5-4 9-9 9Z",
  },
  {
    slug: "swachhta",
    name: "Swachhta",
    tagline: "Swachh Bharat on and around campus",
    description: [
      "Cleanliness drives, Swachhata Pakhwada activities and sanitation awareness in adopted villages, aligned with the Swachh Bharat Mission.",
    ],
    objectives: [
      "Swachhata Pakhwada fortnight activities",
      "Village sanitation surveys",
      "Campus cleanliness drives",
      "Awareness on safe sanitation practice",
    ],
    iconPath: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14",
  },
  {
    slug: "disaster-relief",
    name: "Disaster Preparedness & Relief",
    tagline: "Training and response",
    description: [
      "Himachal Pradesh sees landslides and flash floods most monsoons. The wing trains volunteers in basic response and coordinates relief collection when the district administration asks for support.",
    ],
    objectives: [
      "Disaster response training for volunteers",
      "Relief material collection and dispatch",
      "Mock drills with the institute's safety office",
      "First-response awareness in adopted villages",
    ],
    iconPath: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  },
  {
    slug: "digital-literacy",
    name: "Digital Literacy",
    tagline: "Basic computing where it is scarce",
    description: [
      "Volunteers teach basic computer and smartphone skills to school students and villagers — online forms, government portals, digital payments and staying safe online.",
    ],
    objectives: [
      "Basic computing sessions at partner schools",
      "Help with government portal and scheme applications",
      "Online safety and fraud awareness",
      "Digital payment literacy",
    ],
    iconPath: "M2 4h20v12H2zM8 20h8M12 16v4",
  },
  {
    slug: "women-empowerment",
    name: "Women Empowerment",
    tagline: "Awareness, skills and safety",
    description: [
      "Sessions on health, legal rights and self-defence, along with skill workshops run with self-help groups in adopted villages.",
    ],
    objectives: [
      "Health and hygiene awareness sessions",
      "Legal rights and helpline awareness",
      "Self-defence workshops",
      "Skill workshops with village self-help groups",
    ],
    iconPath: "M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 12v9M9 18h6",
  },
  {
    slug: "community-outreach",
    name: "Community Outreach",
    tagline: "Orphanages, old-age homes and beyond",
    description: [
      "Regular visits to orphanages and old-age homes in the district, clothing and book donation drives, and support for local community events.",
    ],
    objectives: [
      "Regular orphanage and old-age home visits",
      "Clothing and book donation drives",
      "Festival celebrations with the community",
      "Support for district-level welfare programmes",
    ],
    iconPath: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8Z",
  },
];

export const notices: Notice[] = [
  {
    slug: "sample-enrolment-notice",
    title: "NSS enrolment for the 2026–27 session opens",
    summary:
      "First-year students may register for NSS enrolment for the coming session. Placeholder notice — replace from the admin panel.",
    body: [
      "This is placeholder content used to lay out and test the notice page. It will be replaced by a real notice entered through the admin panel.",
      "A real notice would set out eligibility, the enrolment window, the 120-hour annual commitment and the documents required at registration.",
    ],
    category: "Recruitment",
    publishedAt: "2026-07-28",
    isPinned: true,
    session: "2026-27",
    attachments: [
      { title: "Enrolment form", href: "#", bytes: 184320, pages: 2 },
      { title: "Enrolment guidelines", href: "#", bytes: 512000, pages: 6 },
    ],
  },
  {
    slug: "sample-special-camping-notice",
    title: "Special Camping Programme — volunteer selection list",
    summary:
      "Selected volunteers for the seven-day residential camp. Placeholder notice.",
    body: [
      "Placeholder content. A real notice would carry the selection list as an attachment along with reporting instructions and the packing list.",
    ],
    category: "Camp",
    publishedAt: "2026-07-21",
    session: "2026-27",
    attachments: [{ title: "Selection list", href: "#", bytes: 96256, pages: 4 }],
  },
  {
    slug: "sample-blood-donation-notice",
    title: "Blood donation camp — registration open",
    summary: "Registration for the upcoming donation camp. Placeholder notice.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    category: "Event",
    publishedAt: "2026-07-14",
    session: "2026-27",
  },
  {
    slug: "sample-certificate-notice",
    title: "Service certificates for the 2025–26 session",
    summary:
      "Certificate collection details for volunteers who completed their hours. Placeholder notice.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    category: "General",
    publishedAt: "2026-06-30",
    session: "2025-26",
    attachments: [{ title: "Eligible volunteers", href: "#", bytes: 143360, pages: 9 }],
  },
  {
    slug: "sample-circular-notice",
    title: "Circular — revised service-hour reporting format",
    summary: "Revised format for reporting volunteer service hours. Placeholder notice.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    category: "Circular",
    publishedAt: "2026-06-18",
    session: "2025-26",
    attachments: [{ title: "Reporting format", href: "#", bytes: 61440, pages: 1 }],
  },
  {
    slug: "sample-plantation-notice",
    title: "Plantation drive — volunteer call",
    summary: "Call for volunteers for the monsoon plantation drive. Placeholder notice.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    category: "Event",
    publishedAt: "2026-06-05",
    session: "2025-26",
  },
];

export const events: EventItem[] = [
  {
    slug: "sample-blood-donation-camp",
    title: "Blood Donation Camp",
    summary:
      "Donation camp run with the regional hospital. Placeholder event used for layout.",
    body: [
      "Placeholder content. A real event page would carry the schedule, the organising wing, the registration link and a report after the event.",
    ],
    wing: "health-blood-donation",
    startAt: "2026-08-19T09:30:00+05:30",
    endAt: "2026-08-19T16:00:00+05:30",
    venue: "Student Activity Centre, NIT Hamirpur",
    registrationUrl: "#",
    registrationDeadline: "2026-08-17T23:59:00+05:30",
    cover: { alt: "Blood donation camp in progress", label: "Event cover" },
  },
  {
    slug: "sample-plantation-drive",
    title: "Monsoon Plantation Drive",
    summary: "Campus and village plantation drive. Placeholder event.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    wing: "environment",
    startAt: "2026-08-28T07:00:00+05:30",
    endAt: "2026-08-28T11:00:00+05:30",
    venue: "Campus and adopted village",
    cover: { alt: "Volunteers planting saplings", label: "Event cover" },
  },
  {
    slug: "sample-swachhata-pakhwada",
    title: "Swachhata Pakhwada",
    summary: "Fortnight of cleanliness and sanitation activities. Placeholder event.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    wing: "swachhta",
    startAt: "2026-09-01T08:00:00+05:30",
    endAt: "2026-09-15T17:00:00+05:30",
    venue: "Campus and surrounding villages",
    cover: { alt: "Swachhata Pakhwada cleanliness drive", label: "Event cover" },
  },
  {
    slug: "sample-teaching-session",
    title: "Weekly Teaching Session",
    summary: "Regular teaching at a partner government school. Placeholder event.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    wing: "education",
    startAt: "2026-09-06T14:00:00+05:30",
    endAt: "2026-09-06T16:30:00+05:30",
    venue: "Government Senior Secondary School, Hamirpur",
    cover: { alt: "Volunteer teaching a school class", label: "Event cover" },
  },
  {
    slug: "sample-special-camp-2026",
    title: "Special Camping Programme 2026",
    summary: "Seven-day residential camp in the adopted village. Placeholder event.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    wing: "community-outreach",
    startAt: "2026-05-11T08:00:00+05:30",
    endAt: "2026-05-17T18:00:00+05:30",
    venue: "Adopted village, Hamirpur district",
    volunteersCount: 0,
    beneficiaries: 0,
    albumSlug: "sample-special-camping",
    report: { title: "Camp report", href: "#", bytes: 2306867, pages: 28 },
    cover: { alt: "Special camping group at the village", label: "Event cover" },
  },
  {
    slug: "sample-orphanage-visit",
    title: "Orphanage Visit",
    summary: "Volunteer visit and activity session. Placeholder event.",
    body: ["Placeholder content, to be replaced through the admin panel."],
    wing: "community-outreach",
    startAt: "2026-04-20T10:00:00+05:30",
    endAt: "2026-04-20T15:00:00+05:30",
    venue: "Hamirpur district",
    albumSlug: "sample-community-outreach",
    cover: { alt: "Volunteers with children at an orphanage", label: "Event cover" },
  },
];

/**
 * Roles are real; names are not filled in. The NSS office enters the actual roster
 * through the admin panel — see the note at the top of this file.
 */
const PENDING_NAME = "To be added";

export const people: Person[] = [
  {
    id: "coordinator-1",
    name: PENDING_NAME,
    role: "coordinator",
    designation: "Programme Coordinator, NSS",
    department: "NIT Hamirpur",
    session: "2026-27",
    photo: { alt: "Photograph of the Programme Coordinator" },
    order: 1,
  },
  {
    id: "po-1",
    name: PENDING_NAME,
    role: "programme-officer",
    designation: "Programme Officer, Unit I",
    department: "NIT Hamirpur",
    session: "2026-27",
    unit: "Unit I",
    photo: { alt: "Photograph of the Programme Officer, Unit I" },
    order: 1,
  },
  {
    id: "po-2",
    name: PENDING_NAME,
    role: "programme-officer",
    designation: "Programme Officer, Unit II",
    department: "NIT Hamirpur",
    session: "2026-27",
    unit: "Unit II",
    photo: { alt: "Photograph of the Programme Officer, Unit II" },
    order: 2,
  },
  {
    id: "council-1",
    name: PENDING_NAME,
    role: "council",
    designation: "Student Secretary",
    session: "2026-27",
    photo: { alt: "Photograph of the Student Secretary" },
    order: 1,
  },
  {
    id: "council-2",
    name: PENDING_NAME,
    role: "council",
    designation: "Joint Secretary",
    session: "2026-27",
    photo: { alt: "Photograph of the Joint Secretary" },
    order: 2,
  },
  {
    id: "council-3",
    name: PENDING_NAME,
    role: "council",
    designation: "Treasurer",
    session: "2026-27",
    photo: { alt: "Photograph of the Treasurer" },
    order: 3,
  },
  {
    id: "council-4",
    name: PENDING_NAME,
    role: "council",
    designation: "Head, Education & Literacy Wing",
    session: "2026-27",
    photo: { alt: "Photograph of the Education wing head" },
    order: 4,
  },
  {
    id: "council-5",
    name: PENDING_NAME,
    role: "council",
    designation: "Head, Health & Blood Donation Wing",
    session: "2026-27",
    photo: { alt: "Photograph of the Health wing head" },
    order: 5,
  },
  {
    id: "council-6",
    name: PENDING_NAME,
    role: "council",
    designation: "Head, Environment Wing",
    session: "2026-27",
    photo: { alt: "Photograph of the Environment wing head" },
    order: 6,
  },
];

export const albums: Album[] = [
  {
    slug: "sample-special-camping",
    title: "Special Camping Programme",
    date: "2026-05-17",
    description: "Placeholder album. Photographs are uploaded through the admin panel.",
    eventSlug: "sample-special-camp-2026",
    items: Array.from({ length: 8 }, (_, i) => ({
      alt: `Special camping photograph ${i + 1}`,
    })),
  },
  {
    slug: "sample-blood-donation",
    title: "Blood Donation Camp",
    date: "2026-03-12",
    description: "Placeholder album.",
    items: Array.from({ length: 6 }, (_, i) => ({
      alt: `Blood donation camp photograph ${i + 1}`,
    })),
  },
  {
    slug: "sample-plantation",
    title: "Plantation Drive",
    date: "2026-02-08",
    description: "Placeholder album.",
    items: Array.from({ length: 6 }, (_, i) => ({
      alt: `Plantation drive photograph ${i + 1}`,
    })),
  },
  {
    slug: "sample-community-outreach",
    title: "Community Outreach",
    date: "2026-04-20",
    description: "Placeholder album.",
    eventSlug: "sample-orphanage-visit",
    items: Array.from({ length: 6 }, (_, i) => ({
      alt: `Community outreach photograph ${i + 1}`,
    })),
  },
];

export const documents: DocumentItem[] = [
  {
    title: "NSS Annual Report 2025–26",
    category: "Annual Report",
    year: 2026,
    href: "#",
    bytes: 4404019,
    pages: 42,
  },
  {
    title: "NSS Annual Report 2024–25",
    category: "Annual Report",
    year: 2025,
    href: "#",
    bytes: 3984589,
    pages: 38,
  },
  {
    title: "Special Camping Report 2026",
    category: "Camp Report",
    year: 2026,
    href: "#",
    bytes: 2306867,
    pages: 28,
  },
  {
    title: "NSS Constitution / Manual",
    category: "Constitution",
    href: "#",
    bytes: 1258291,
    pages: 64,
  },
  {
    title: "Volunteer enrolment form",
    category: "Form",
    href: "#",
    bytes: 184320,
    pages: 2,
  },
  {
    title: "Service-hour reporting format",
    category: "Form",
    href: "#",
    bytes: 61440,
    pages: 1,
  },
  {
    title: "Circular — service-hour reporting",
    category: "Circular",
    year: 2026,
    href: "#",
    bytes: 61440,
    pages: 1,
  },
];

export const achievements: Achievement[] = [
  {
    title: "Placeholder recognition",
    description:
      "Awards and recognitions are entered through the admin panel. This card exists to show the layout.",
    date: "2026-01-26",
    media: { alt: "Award ceremony photograph" },
  },
  {
    title: "Placeholder recognition",
    description: "Second placeholder card.",
    date: "2025-11-14",
    media: { alt: "Recognition photograph" },
  },
  {
    title: "Placeholder recognition",
    description: "Third placeholder card.",
    date: "2025-09-24",
    media: { alt: "Recognition photograph" },
  },
];

export const faqs: Faq[] = [
  {
    question: "Who can enrol in NSS?",
    answer:
      "Placeholder answer. Enrolment eligibility is confirmed by the NSS office each session and published as a notice.",
  },
  {
    question: "How many hours do I need to complete?",
    answer:
      "The National Service Scheme requires 120 hours of service per year, or 240 hours across two years, along with participation in one special camping programme.",
  },
  {
    question: "What is the Special Camping Programme?",
    answer:
      "A seven-day residential camp in an adopted village, covering surveys, sanitation, health camps and literacy work.",
  },
  {
    question: "Do I get a certificate?",
    answer:
      "Placeholder answer. Certificate issue is confirmed by the NSS office and announced through a notice.",
  },
  {
    question: "How do I log my service hours?",
    answer:
      "Placeholder answer. Hours are currently reported on the prescribed format available under Reports & Documents.",
  },
  {
    question: "Can I choose which wing to work with?",
    answer:
      "Placeholder answer. Volunteers indicate a preferred wing at enrolment and may work across wings through the year.",
  },
];

/** Convenience lookups used by page components. */
export const wingBySlug = new Map(wings.map((w) => [w.slug, w]));
export const noticeBySlug = new Map(notices.map((n) => [n.slug, n]));
export const eventBySlug = new Map(events.map((e) => [e.slug, e]));
export const albumBySlug = new Map(albums.map((a) => [a.slug, a]));

export function peopleByRole(role: Person["role"]): Person[] {
  return people.filter((p) => p.role === role).sort((a, b) => a.order - b.order);
}

const NOW = () => Date.now();

export function upcomingEvents(): EventItem[] {
  const now = NOW();
  return events
    .filter((e) => new Date(e.endAt ?? e.startAt).getTime() >= now)
    .sort((a, b) => +new Date(a.startAt) - +new Date(b.startAt));
}

export function pastEvents(): EventItem[] {
  const now = NOW();
  return events
    .filter((e) => new Date(e.endAt ?? e.startAt).getTime() < now)
    .sort((a, b) => +new Date(b.startAt) - +new Date(a.startAt));
}

export function sortedNotices(): Notice[] {
  return [...notices].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return +new Date(b.publishedAt) - +new Date(a.publishedAt);
  });
}
