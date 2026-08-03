import "server-only";

import { cache } from "react";

import type { EventItem } from "@/content/types";

import { fromSource } from "./base";
import { toEvent } from "./mappers";
import { eventInclude, PUBLIC_STATUS } from "./queries";

/** An event counts as over once its end (or start, if single-day) has passed. */
const endOf = (e: EventItem) => new Date(e.endAt ?? e.startAt).getTime();

const byStartDesc = (a: EventItem, b: EventItem) =>
  +new Date(b.startAt) - +new Date(a.startAt);

export const getEvents = cache(async (): Promise<EventItem[]> => {
  return fromSource(
    async (db) => {
      const rows = await db.event.findMany({
        where: PUBLIC_STATUS,
        include: eventInclude,
        orderBy: { startAt: "desc" },
      });
      return rows.map(toEvent);
    },
    (snapshot) => [...snapshot.events].sort(byStartDesc),
  );
});

export const getEvent = cache(async (slug: string): Promise<EventItem | null> => {
  return fromSource(
    async (db) => {
      const row = await db.event.findFirst({
        where: { slug, ...PUBLIC_STATUS },
        include: eventInclude,
      });
      return row ? toEvent(row) : null;
    },
    (snapshot) => snapshot.events.find((e) => e.slug === slug) ?? null,
  );
});

export async function getUpcomingEvents(): Promise<EventItem[]> {
  const now = Date.now();
  return (await getEvents())
    .filter((e) => endOf(e) >= now)
    .sort((a, b) => +new Date(a.startAt) - +new Date(b.startAt));
}

export async function getPastEvents(): Promise<EventItem[]> {
  const now = Date.now();
  return (await getEvents()).filter((e) => endOf(e) < now).sort(byStartDesc);
}

export async function getEventsByWing(wingSlug: string): Promise<EventItem[]> {
  return (await getEvents()).filter((e) => e.wing === wingSlug);
}
