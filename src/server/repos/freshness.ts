import "server-only";

import { cache } from "react";

import { prisma } from "@/server/db";

/**
 * When public content last actually changed.
 *
 * GIGW requires a "last updated" stamp, and an auditor will check that it moves
 * when content moves. A build-time constant fails that test the moment the site
 * is deployed without a content change — or worse, passes it dishonestly by
 * moving when nothing changed.
 *
 * Takes the newest `updatedAt` across the models a visitor can actually see.
 */
export const getLastUpdated = cache(async (): Promise<Date | null> => {
  if (!prisma) return null;

  try {
    const [notice, event, page, person, wing, document] = await Promise.all([
      prisma.notice.findFirst({
        where: { status: "PUBLISHED" },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.event.findFirst({
        where: { status: "PUBLISHED" },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.page.findFirst({
        where: { status: "PUBLISHED" },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.person.findFirst({
        where: { isPublic: true },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.wing.findFirst({
        where: { isActive: true },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
      prisma.document.findFirst({
        where: { status: "PUBLISHED" },
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true },
      }),
    ]);

    const times = [notice, event, page, person, wing, document]
      .map((row) => row?.updatedAt)
      .filter((d): d is Date => d instanceof Date);

    if (times.length === 0) return null;
    return times.reduce((latest, d) => (d > latest ? d : latest));
  } catch (error) {
    // Falls back to the snapshot's own timestamp via the caller, rather than
    // showing today's date and implying a change that did not happen.
    console.error("[freshness] could not read last-updated", error);
    return null;
  }
});
