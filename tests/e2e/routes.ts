/**
 * The public routes every accessibility gate runs over.
 *
 * Chosen to cover each distinct *layout*, not every URL: a second notice page
 * exercises the same template as the first. Anything with its own structure —
 * lists, detail pages, forms, tables, the gallery grid — is here.
 */
export const PUBLIC_ROUTES = [
  { path: "/", name: "home" },
  { path: "/notices", name: "notices list" },
  { path: "/notices/sample-blood-donation-notice", name: "notice detail" },
  { path: "/events", name: "events list" },
  { path: "/gallery", name: "gallery index" },
  { path: "/reports", name: "reports (table)" },
  { path: "/people/coordinators", name: "people" },
  { path: "/programmes", name: "programmes" },
  { path: "/join", name: "join (form)" },
  { path: "/feedback", name: "feedback (form)" },
  { path: "/contact", name: "contact" },
  { path: "/faqs", name: "faqs" },
  { path: "/search?q=camp", name: "search results" },
  { path: "/about/vision-mission", name: "CMS page" },
  { path: "/website-policies", name: "statutory page" },
  { path: "/accessibility-statement", name: "accessibility statement" },
  { path: "/sitemap", name: "sitemap page" },
] as const;
