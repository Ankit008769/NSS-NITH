import "server-only";

/**
 * The content API the public site is built against.
 *
 * Pages import from here and nowhere else. Prisma is imported only inside
 * src/server/db.ts and these repositories, so swapping storage or adding a cache
 * layer never reaches a page component.
 */

export { getAlbum, getAlbums } from "./albums";
export { getDocuments } from "./documents";
export {
  getEvent,
  getEvents,
  getEventsByWing,
  getPastEvents,
  getUpcomingEvents,
} from "./events";
export { getLatestNotices, getNotice, getNotices } from "./notices";
export { getPage, getPages } from "./pages";
export { searchContent, type SearchResult } from "./search";
export { getPeople, getPeopleByRole } from "./people";
export { getAchievements, getFaqs, getHeroSlides, getStats } from "./site";
export { getWing, getWingMap, getWings } from "./wings";

export { getContentStatus, getContentSource } from "../content-source";
