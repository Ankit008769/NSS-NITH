import { KonarkWheel } from "@/components/brand/konark-wheel";

/**
 * Shown wherever a list has no rows yet. Phase 2 runs on thin fixture data and the
 * real site starts empty until the NSS office enters content, so "nothing here yet"
 * is a first-class state, not an afterthought — and it says who will fill it.
 */
export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-md border border-dashed border-ink-300 bg-paper px-6 py-12 text-center">
      <KonarkWheel size={40} className="text-ink-300" />
      <p className="mt-4 font-semibold text-ink-900">{title}</p>
      {description && (
        <p className="measure mt-1 text-sm text-ink-500">{description}</p>
      )}
    </div>
  );
}
