import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DateBlock } from "@/components/ui/date-block";
import { MediaSlot } from "@/components/ui/media-slot";
import type { EventItem } from "@/content/types";
import { formatTime } from "@/lib/utils";
import { getWingMap } from "@/server/repos";

/**
 * Both components resolve the wing name themselves rather than taking it as a
 * prop. `getWingMap` is request-memoised, so a page of twelve event cards still
 * costs one query.
 */

/** Compact row used in the homepage "Upcoming Events" column. */
export async function EventRow({ event }: { event: EventItem }) {
  const wing = (await getWingMap()).get(event.wing);
  return (
    <li className="flex gap-3 border-b border-ink-300 py-3 last:border-0 sm:gap-4">
      <DateBlock date={event.startAt} />
      <div className="min-w-0 flex-1">
        {/* The row's primary target: 44px tall, matching NoticeRow. */}
        <Link
          href={`/events/${event.slug}`}
          className="inline-flex min-h-11 items-center py-2.5 font-medium text-navy-700 hover:underline"
        >
          {event.title}
        </Link>
        <p className="mt-1 text-sm text-ink-500">
          {event.isAllDay ? "All day" : formatTime(event.startAt)} · {event.venue}
        </p>
        {wing && (
          <div className="mt-2">
            <Badge variant="wing">{wing.name}</Badge>
          </div>
        )}
      </div>
    </li>
  );
}

/** Full card used on the events index and wing pages. */
export async function EventCard({ event }: { event: EventItem }) {
  const wing = (await getWingMap()).get(event.wing);
  return (
    <Card as="article" className="flex flex-col overflow-hidden">
      <MediaSlot
        alt={event.cover.alt}
        media={event.cover}
        label={event.cover.label}
        ratio="16/9"
        rounded={false}
        className="border-0 border-b"
      />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start gap-3">
          <DateBlock date={event.startAt} />
          <div className="min-w-0">
            <h3 className="text-h4">
              <Link
                href={`/events/${event.slug}`}
                className="text-navy-700 hover:underline"
              >
                {event.title}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-ink-500">{event.venue}</p>
          </div>
        </div>

        <p className="text-sm text-ink-700">{event.summary}</p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          {wing && <Badge variant="wing">{wing.name}</Badge>}
          {event.registrationUrl && (
            <Badge variant="success">Registration open</Badge>
          )}
        </div>
      </div>
    </Card>
  );
}
