/**
 * Konark wheel motif.
 *
 * This is OUR line-art interpretation of the Konark Sun Temple *Rath* wheel that the
 * NSS emblem is based on — eight spokes, representing the 24 hours of a day. It is a
 * decorative mark used for watermarks, placeholders and section rules.
 *
 * It is NOT the official NSS emblem. The real emblem is an official insignia and gets
 * uploaded through the admin panel's media library (Phase 4), then swapped into the
 * masthead. Until then this stands in, so the shell reads as finished rather than broken.
 */

type Props = {
  /** Rendered size in px. */
  size?: number;
  className?: string;
  /** Decorative by default; pass a title to expose it to assistive tech. */
  title?: string;
};

export function KonarkWheel({ size = 48, className, title }: Props) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * 360) / 8);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {/* Outer rim */}
      <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle
        cx="50"
        cy="50"
        r="38"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {/* Eight spokes — the 24 hours of a day */}
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        {spokes.map((angle) => (
          <line
            key={angle}
            x1="50"
            y1="50"
            x2="50"
            y2="12"
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
      </g>

      {/* Axle detail between the spokes */}
      <g stroke="currentColor" strokeWidth="1.25" opacity="0.75">
        {spokes.map((angle) => (
          <line
            key={`m-${angle}`}
            x1="50"
            y1="22"
            x2="50"
            y2="12"
            transform={`rotate(${angle + 22.5} 50 50)`}
          />
        ))}
      </g>

      {/* Hub */}
      <circle
        cx="50"
        cy="50"
        r="15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="50" cy="50" r="8" fill="currentColor" />
    </svg>
  );
}
