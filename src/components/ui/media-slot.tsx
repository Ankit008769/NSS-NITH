import { KonarkWheel } from "@/components/brand/konark-wheel";
import { cn } from "@/lib/utils";

/**
 * The photo placeholder contract (docs/01 §6).
 *
 * The site ships with zero photographs by design — real media arrives through the
 * admin panel's media library. Every image position on the site renders this instead,
 * so that:
 *   - layout never shifts when a real photo lands later (the ratio box is already there)
 *   - `alt` is a REQUIRED prop, so an image can never reach production without it
 *   - the intended subject is visible during review, which makes content gaps obvious
 *
 * As the original version of this file promised, it now takes an optional `media`
 * prop and renders the real photograph once one has been uploaded, falling back
 * to the placeholder while the slot is still empty. Call sites did not change.
 */

export type AspectRatio = "16/9" | "4/3" | "3/2" | "1/1" | "3/4" | "21/9";

const ratioClass: Record<AspectRatio, string> = {
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  "3/2": "aspect-[3/2]",
  "1/1": "aspect-square",
  "3/4": "aspect-[3/4]",
  "21/9": "aspect-[21/9]",
};

/**
 * What a slot needs to know about an uploaded file.
 *
 * `url` is optional as well as nullable so that a `MediaRef` — where the field is
 * simply absent until a file exists — can be passed straight through.
 */
export type SlotMedia = {
  url?: string | null;
  width?: number | null;
  height?: number | null;
};

type Props = {
  /**
   * Required. Describes the photograph that WILL occupy this slot. Not optional and
   * not defaulted — a missing alt should be a type error, not a runtime lint warning.
   * Use `alt=""` explicitly only for genuinely decorative slots.
   */
  alt: string;
  /**
   * The uploaded photograph, when there is one. A Media row exists as soon as
   * something needs a picture, but its `url` stays null until a file is actually
   * uploaded — so this is checked rather than assumed.
   */
  media?: SlotMedia | null;
  ratio?: AspectRatio;
  /** Short label drawn inside the box, e.g. "Special Camping — Day 3". */
  label?: string;
  className?: string;
  /** Suppresses the wheel watermark for very small slots (avatars, thumbnails). */
  compact?: boolean;
  rounded?: boolean;
  /**
   * Set on the single most important image above the fold. Everything else stays
   * lazy — a gallery of forty photographs must not block the page.
   */
  priority?: boolean;
};

export function MediaSlot({
  alt,
  media,
  ratio = "16/9",
  label,
  className,
  compact = false,
  rounded = true,
  priority = false,
}: Props) {
  const box = cn(
    "relative flex w-full items-center justify-center overflow-hidden border border-ink-300 bg-ink-100",
    ratioClass[ratio],
    rounded && "rounded-md",
    className,
  );

  if (media?.url) {
    return (
      <div className={box} data-media-slot="filled">
        {/*
          A plain <img>, deliberately, not next/image: the upload pipeline has
          already stripped EXIF, capped the longest edge and encoded AVIF, so
          routing it through the optimiser again would re-encode an image that is
          already the size and format we want.

          Width and height are set from the stored dimensions so the browser
          reserves the right space and the aspect box never jumps.
        */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={media.url}
          alt={alt}
          {...(media.width ? { width: media.width } : {})}
          {...(media.height ? { height: media.height } : {})}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          {...(priority ? { fetchPriority: "high" as const } : {})}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={box}
      // The slot is a stand-in for an image; expose the intended alt text so that
      // reviewers using a screen reader still hear what belongs here.
      role="img"
      aria-label={alt || undefined}
      aria-hidden={alt === "" ? true : undefined}
      data-media-slot=""
    >
      {!compact && (
        <KonarkWheel size={72} className="absolute text-navy-600 opacity-[0.12]" />
      )}
      {label && (
        <span className="relative px-3 text-center text-xs font-medium tracking-wide text-ink-500 uppercase">
          {label}
        </span>
      )}
    </div>
  );
}
