/**
 * Site-wide metadata that the footer's GIGW "last updated" stamp reads.
 *
 * As of Phase 6 the footer reads `MAX(updatedAt)` across published content via
 * `server/repos/freshness.ts`. This constant remains as the floor for the
 * zero-service case, where there is no database to ask — it is the date the
 * snapshot generation was last known good, not a build stamp.
 */
export const siteMeta = {
  lastUpdated: "2026-08-02",
} as const;
