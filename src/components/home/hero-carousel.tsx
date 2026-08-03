"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { MediaSlot } from "@/components/ui/media-slot";
import type { HeroSlide } from "@/content/types";
import { usePrefersReducedMotion } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

/**
 * Hero carousel.
 *
 * Autoplay is OFF by default and there is an explicit play/pause control, because
 * WCAG 2.2.2 requires a mechanism to stop any auto-updating content and auto-rotating
 * carousels are a well-known accessibility failure. When autoplay is running:
 *   - it stops permanently once the user interacts
 *   - it pauses on hover and on focus-within
 *   - it never starts at all under prefers-reduced-motion
 *
 * The slide region is a labelled group with aria-roledescription="carousel" and a
 * polite live region announcing "Slide N of M" on change.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);

  // A media query is external state — read it through useSyncExternalStore rather
  // than copying it into React state from an effect.
  const reducedMotion = usePrefersReducedMotion();

  const count = slides.length;

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  useEffect(() => {
    if (!playing || paused || reducedMotion || count < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => window.clearInterval(id);
  }, [playing, paused, reducedMotion, count]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPlaying(false);
      go(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPlaying(false);
      go(index + 1);
    }
  };

  const slide = slides[index];
  if (!slide) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative bg-navy-900"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      data-print="hide"
    >
      <div
        aria-roledescription="slide"
        aria-label={`Slide ${index + 1} of ${count}`}
        className="relative"
      >
        <MediaSlot
          alt={slide.media.alt}
          media={slide.media}
          label={slide.media.label}
          ratio="21/9"
          rounded={false}
          className="max-h-[26rem] min-h-[16rem] border-0 bg-navy-800"
        />

        {/* Navy scrim keeps white text at AA over whatever photograph lands here. */}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900 via-navy-900/85 to-navy-900/30" />

        <div className="absolute inset-0 flex items-center">
          <div className="container-content">
            <div className="max-w-xl py-6">
              <p className="mb-2 flex items-center gap-2">
                <span className="h-0.5 w-8 bg-red-500" aria-hidden="true" />
                <span className="text-xs font-bold tracking-[0.2em] text-paper/80 uppercase">
                  NSS NIT Hamirpur
                </span>
              </p>
              <h2 className="font-serif text-display font-semibold text-paper">
                {slide.headline}
              </h2>
              <p className="mt-3 text-body text-paper/90">{slide.subhead}</p>
              {slide.ctaLabel && slide.ctaHref && (
                <Link
                  href={slide.ctaHref}
                  data-hc-edge=""
                  className="mt-5 inline-flex min-h-11 items-center rounded-md bg-red-600 px-5 font-semibold text-paper hover:bg-red-700"
                >
                  {slide.ctaLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="border-t border-navy-700 bg-navy-950">
        <div className="container-content flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-1">
            <CarouselButton
              label="Previous slide"
              onClick={() => {
                setPlaying(false);
                go(index - 1);
              }}
              path="m15 18-6-6 6-6"
            />
            <CarouselButton
              label={playing ? "Pause automatic slide rotation" : "Start automatic slide rotation"}
              onClick={() => setPlaying((p) => !p)}
              path={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "m6 4 14 8-14 8z"}
              filled={!playing}
            />
            <CarouselButton
              label="Next slide"
              onClick={() => {
                setPlaying(false);
                go(index + 1);
              }}
              path="m9 18 6-6-6-6"
            />
          </div>

          <ul className="flex items-center gap-2">
            {slides.map((s, i) => (
              <li key={s.headline}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    go(i);
                  }}
                  aria-label={`Go to slide ${i + 1}: ${s.headline}`}
                  aria-current={i === index ? "true" : undefined}
                  className="flex h-11 w-11 items-center justify-center"
                >
                  {/*
                    The dot stays visually small, but the button around it is a
                    full 44px target (WCAG 2.5.8). Shrinking the control to the
                    size of the dot would make it nearly unhittable on a phone —
                    which is exactly where a carousel is hardest to use.
                  */}
                  <span
                    data-hc-edge=""
                    className={cn(
                      "block h-2.5 w-6 rounded-full border transition-colors",
                      i === index
                        ? "border-red-500 bg-red-500"
                        : "border-paper/50 bg-paper/35 hover:bg-paper/60",
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Announced to screen readers on change, without stealing focus. */}
      <div aria-live="polite" className="sr-only">
        {`Slide ${index + 1} of ${count}: ${slide.headline}`}
      </div>
    </section>
  );
}

function CarouselButton({
  label,
  onClick,
  path,
  filled = false,
}: {
  label: string;
  onClick: () => void;
  path: string;
  filled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      // 44×44 minimum touch target (WCAG 2.5.8). The icon stays 18px; only the
      // hit area grows.
      className="inline-flex h-11 w-11 items-center justify-center rounded-md text-paper hover:bg-navy-800"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d={path} />
      </svg>
    </button>
  );
}
