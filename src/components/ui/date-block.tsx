import { dateParts } from "@/lib/utils";

/**
 * The fixed-width date block used on event cards and notice rows. Government and
 * institute sites are scanned by date first, so it gets a dedicated, aligned column
 * rather than being buried in a metadata line.
 */
export function DateBlock({ date }: { date: string | Date }) {
  const { day, month, year } = dateParts(date);
  const iso = (typeof date === "string" ? new Date(date) : date).toISOString();

  return (
    <time
      dateTime={iso}
      data-tabular
      className="flex w-16 shrink-0 flex-col items-center justify-center rounded-md border border-ink-300 bg-navy-50 py-2 leading-none"
    >
      <span className="text-h3 font-bold text-navy-700">{day}</span>
      <span className="mt-1 text-xs font-semibold tracking-wider text-navy-600">
        {month}
      </span>
      <span className="mt-0.5 text-xs text-ink-500">{year}</span>
    </time>
  );
}
