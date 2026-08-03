"use client";

import { useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";

/**
 * Whether an event has finished, and whether registration is still open, are
 * *view-time* facts, not build-time ones.
 *
 * The event pages are statically generated, so computing this on the server would
 * freeze the answer at build time and the site would keep offering "Register" on an
 * event that closed months ago. So the time-dependent slice is computed on the client
 * against the visitor's own clock, and the server renders nothing for it.
 *
 * `getSnapshot` returns a cached timestamp rather than a live `Date.now()`: React
 * compares snapshots with Object.is on every render, and a fresh value each call
 * would loop forever. "Now, as of first paint" is all this needs.
 */
let cachedNow = 0;

function getNowSnapshot(): number {
  if (cachedNow === 0) cachedNow = Date.now();
  return cachedNow;
}

const noopSubscribe = () => () => {};

function useNow(): number | null {
  return useSyncExternalStore<number | null>(
    noopSubscribe,
    getNowSnapshot,
    () => null, // server: unknown
  );
}

type Props = {
  startAt: string;
  endAt?: string;
  registrationUrl?: string;
  registrationDeadline?: string;
};

export function EventStatusBadge({ startAt, endAt, registrationUrl, registrationDeadline }: Props) {
  const now = useNow();
  if (now === null) return null;

  const isPast = new Date(endAt ?? startAt).getTime() < now;
  if (isPast) return <Badge variant="neutral">Completed</Badge>;

  const open =
    Boolean(registrationUrl) &&
    (!registrationDeadline || new Date(registrationDeadline).getTime() > now);

  return open ? <Badge variant="success">Registration open</Badge> : null;
}

export function EventRegisterButton({
  startAt,
  endAt,
  registrationUrl,
  registrationDeadline,
}: Props) {
  const now = useNow();
  if (now === null || !registrationUrl) return null;

  const isPast = new Date(endAt ?? startAt).getTime() < now;
  const open =
    !isPast &&
    (!registrationDeadline || new Date(registrationDeadline).getTime() > now);
  if (!open) return null;

  return (
    <ButtonLink href={registrationUrl} variant="accent" className="mt-5 w-full">
      Register
    </ButtonLink>
  );
}
