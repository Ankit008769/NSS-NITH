/**
 * Site chrome configuration.
 *
 * Phase 2 note: this is the ONE place where structural copy is hardcoded, and only
 * because navigation shape is a routing concern. From Phase 5 the menu builder writes
 * `NavItem` rows and this becomes the seed/fallback for that table. Everything else —
 * notices, events, people, page copy — comes from fixtures now and the CMS later.
 */

export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavGroup = {
  label: string;
  /** Present when the item opens a mega-menu; absent for direct links. */
  items?: NavLink[];
  href?: string;
  /** Renders as the single red CTA in the nav bar. */
  emphasis?: boolean;
};

export const siteConfig = {
  name: "National Service Scheme",
  unit: "NIT Hamirpur",
  shortName: "NSS NITH",
  motto: "NOT ME BUT YOU",
  description:
    "The National Service Scheme unit of the National Institute of Technology Hamirpur — community service, special camping and volunteer programmes.",
  parentOrg: "Ministry of Youth Affairs & Sports, Government of India",
  institute: "National Institute of Technology Hamirpur",
  instituteUrl: "https://nith.ac.in",
  nssNationalUrl: "https://nss.gov.in",
  contact: {
    office: "NSS Office, Student Activity Centre, NIT Hamirpur",
    address: "NIT Hamirpur, Hamirpur, Himachal Pradesh 177005",
    email: "nss@nith.ac.in",
    phone: "+91 1972 254 000",
  },
  socials: [
    { label: "Instagram", href: "#" },
    { label: "Facebook", href: "#" },
    { label: "YouTube", href: "#" },
    { label: "X", href: "#" },
  ],
} as const;

export const primaryNav: NavGroup[] = [
  {
    label: "About",
    items: [
      {
        label: "About NSS",
        href: "/about/nss",
        description: "The national scheme, its motto, emblem and history",
      },
      {
        label: "NSS at NIT Hamirpur",
        href: "/about/unit",
        description: "Our units, volunteer strength and the work we do",
      },
      {
        label: "Vision & Mission",
        href: "/about/vision-mission",
        description: "Objectives and guiding principles",
      },
      {
        label: "Organisational Structure",
        href: "/about/structure",
        description: "From the Ministry down to the unit",
      },
      {
        label: "NSS Constitution",
        href: "/about/constitution",
        description: "The scheme's governing document",
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        label: "Coordinator & Officers",
        href: "/people/coordinators",
        description: "Programme Coordinator and Programme Officers",
      },
      {
        label: "Student Council",
        href: "/people/council",
        description: "Office bearers for the current session",
      },
      {
        label: "Volunteer Directory",
        href: "/people/volunteers",
        description: "Enrolled volunteers by session and unit",
      },
      {
        label: "Alumni",
        href: "/people/alumni",
        description: "Former officers and notable volunteers",
      },
    ],
  },
  {
    label: "Programmes",
    items: [
      {
        label: "All Wings",
        href: "/programmes",
        description: "The eight verticals our work is organised into",
      },
      {
        label: "Regular Activities",
        href: "/programmes/regular",
        description: "Year-round service — the 120-hour commitment",
      },
      {
        label: "Special Camping",
        href: "/programmes/special-camping",
        description: "The seven-day residential camp in an adopted village",
      },
    ],
  },
  {
    label: "Events",
    items: [
      { label: "Upcoming Events", href: "/events", description: "What's next" },
      {
        label: "Past Events",
        href: "/events?filter=past",
        description: "Reports and photographs from completed activities",
      },
    ],
  },
  {
    label: "Media",
    items: [
      { label: "Photo Gallery", href: "/gallery", description: "Albums by event" },
      { label: "Videos", href: "/gallery/videos", description: "With transcripts" },
      {
        label: "Achievements",
        href: "/achievements",
        description: "Awards and recognition",
      },
    ],
  },
  {
    label: "Resources",
    items: [
      {
        label: "Reports & Documents",
        href: "/reports",
        description: "Annual reports, camp reports, circulars, forms",
      },
      { label: "FAQs", href: "/faqs", description: "Common questions about enrolment" },
      {
        label: "Archive",
        href: "/archive",
        description: "Older notices and events by year",
      },
    ],
  },
  { label: "Join NSS", href: "/join", emphasis: true },
];

/** Footer columns. Statutory links live in their own row — see doc 04 §2. */
export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "About",
    links: [
      { label: "About NSS", href: "/about/nss" },
      { label: "NSS at NIT Hamirpur", href: "/about/unit" },
      { label: "Vision & Mission", href: "/about/vision-mission" },
      { label: "Organisational Structure", href: "/about/structure" },
    ],
  },
  {
    heading: "Participate",
    links: [
      { label: "Join NSS", href: "/join" },
      { label: "Programmes", href: "/programmes" },
      { label: "Events", href: "/events" },
      { label: "Notices", href: "/notices" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Reports & Documents", href: "/reports" },
      { label: "Photo Gallery", href: "/gallery" },
      { label: "Achievements", href: "/achievements" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
];

export const statutoryLinks: NavLink[] = [
  { label: "Accessibility Statement", href: "/accessibility-statement" },
  { label: "Website Policies", href: "/website-policies" },
  { label: "Disclaimer", href: "/disclaimer" },
  { label: "Help", href: "/help" },
  { label: "Site Map", href: "/sitemap" },
  { label: "Feedback", href: "/feedback" },
  { label: "Contact Us", href: "/contact" },
];

/** Institutional convention — see nith.ac.in "Important Links". */
export const importantLinks: NavLink[] = [
  { label: "NSS — Ministry of Youth Affairs & Sports", href: "https://nss.gov.in" },
  { label: "NIT Hamirpur", href: "https://nith.ac.in" },
  { label: "MY Bharat", href: "https://mybharat.gov.in" },
  { label: "Ministry of Youth Affairs & Sports", href: "https://yas.gov.in" },
  { label: "MyGov", href: "https://mygov.in" },
  { label: "Swachh Bharat Mission", href: "https://swachhbharatmission.ddws.gov.in" },
  { label: "National Portal of India", href: "https://india.gov.in" },
];
