import Image from "next/image";

/**
 * The real NSS and NIT Hamirpur emblems.
 *
 * These replace `<KonarkWheel>` wherever it stood in for an actual logo — the
 * masthead, the footer and the admin chrome. KonarkWheel is still used, and
 * should stay, for *decorative* purposes: empty states, error pages, the
 * MediaSlot watermark and the motto band all tint it with `currentColor`, which
 * a raster emblem cannot do.
 *
 * Served through `next/image` so the source PNGs are converted to AVIF/WebP and
 * sized per breakpoint — the originals are 40–70 KiB each, which would
 * otherwise undo a good part of the page-weight work.
 */

/**
 * Both emblems default to `alt=""`.
 *
 * In every current placement the emblem sits beside text that already names the
 * organisation ("National Service Scheme / National Institute of Technology
 * Hamirpur"), usually inside the same link. Giving the image its own alt text
 * there makes a screen reader announce the name twice. Pass an explicit `alt`
 * only where the emblem stands alone with no adjacent label.
 */
type EmblemProps = {
  size?: number;
  className?: string;
  alt?: string;
  priority?: boolean;
};

export function NssEmblem({
  size = 64,
  className,
  alt = "",
  priority = false,
}: EmblemProps) {
  return (
    <Image
      src="/nss-emblem.png"
      width={size}
      height={size}
      alt={alt}
      priority={priority}
      className={className}
      // The source is a square 256px master; asking for exactly the rendered
      // size keeps the request small on phones.
      sizes={`${size}px`}
    />
  );
}

/**
 * The institute emblem, cropped from the wide NITH lockup.
 *
 * The full lockup file is mostly *white* Hindi text intended for a dark
 * background — 75% of its visible pixels are near-white, so on the paper
 * masthead it would simply not be there. Only the gold emblem is used on light
 * surfaces; see `NithLockupOnDark` for the full version.
 */
export function NithEmblem({
  size = 64,
  className,
  alt = "",
  priority = false,
}: EmblemProps) {
  return (
    <Image
      src="/nith-emblem.png"
      width={size}
      height={size}
      alt={alt}
      priority={priority}
      className={className}
      sizes={`${size}px`}
    />
  );
}

/**
 * The full NITH lockup — emblem plus the Hindi institute name.
 *
 * Only legible on a dark surface. Do not put this on `bg-paper`.
 */
export function NithLockupOnDark({
  width = 260,
  className,
  alt = "",
}: {
  width?: number;
  className?: string;
  alt?: string;
}) {
  // Source is 900×142, so the height follows that ratio.
  const height = Math.round((width * 142) / 900);
  return (
    <Image
      src="/nith-lockup-on-dark.png"
      width={width}
      height={height}
      alt={alt}
      className={className}
      sizes={`${width}px`}
    />
  );
}
