import "server-only";

import { revalidatePath } from "next/cache";

/**
 * Public paths affected by each kind of content change.
 *
 * Publishing a notice has to refresh the notice itself, the notices index, the
 * home page (which carries the latest six) and the archive. Missing one of these
 * is the classic "I published it but it isn't showing" bug, so the mapping lives
 * in one place rather than being remembered at each call site.
 */
export function revalidateNotice(slug?: string): void {
  revalidatePath("/");
  revalidatePath("/notices");
  revalidatePath("/archive");
  revalidatePath("/search");
  if (slug) revalidatePath(`/notices/${slug}`);
}

export function revalidateEvent(slug?: string, wingSlug?: string): void {
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/archive");
  revalidatePath("/search");
  if (slug) revalidatePath(`/events/${slug}`);
  if (wingSlug) revalidatePath(`/programmes/${wingSlug}`);
}

export function revalidatePeople(): void {
  revalidatePath("/people/coordinators");
  revalidatePath("/people/council");
  revalidatePath("/people/volunteers");
  revalidatePath("/people/alumni");
}

export function revalidateMediaSurfaces(): void {
  revalidatePath("/");
  revalidatePath("/gallery");
}
