"use client";

import {
  STORAGE_CONTRAST,
  STORAGE_TEXT,
  TEXT_SIZES,
  useHighContrast,
  useHydrated,
  useTextSize,
} from "@/lib/display-prefs";
import { cn } from "@/lib/utils";

/**
 * The government-site accessibility toolbar: text resize and high-contrast mode
 * (doc 04 §1). Both are GIGW expectations and both are genuinely used — campus
 * notices get read on cheap phones in bright sunlight.
 *
 * Preferences live on `<html>` as data attributes, applied BEFORE first paint by the
 * inline script below, so there is no flash of the default theme. This component
 * reads that state through `useSyncExternalStore` (see lib/display-prefs.ts) rather
 * than mirroring it into React state.
 */
export function AccessibilityControls() {
  const [textSize, setTextSize] = useTextSize();
  const [highContrast, toggleContrast] = useHighContrast();
  const hydrated = useHydrated();

  const step = (direction: -1 | 1) => {
    const index = TEXT_SIZES.indexOf(textSize);
    const next = TEXT_SIZES[Math.min(TEXT_SIZES.length - 1, Math.max(0, index + direction))];
    if (next) setTextSize(next);
  };

  // 44×44 minimum. These are the accessibility controls — small targets here
  // would fail the people most likely to use them.
  const btn =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 " +
    "text-sm font-semibold text-navy-700 hover:bg-navy-100";

  return (
    <div className="flex items-center gap-1" data-print="hide">
      <span className="sr-only" id="a11y-tools-label">
        Accessibility tools
      </span>
      <div
        className="flex items-center gap-0.5"
        role="group"
        aria-labelledby="a11y-tools-label"
      >
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={hydrated && textSize === TEXT_SIZES[0]}
          className={cn(btn, "disabled:opacity-40")}
          aria-label="Decrease text size"
        >
          A<span aria-hidden="true">−</span>
        </button>
        <button
          type="button"
          onClick={() => setTextSize("md")}
          className={btn}
          aria-label="Reset text size to default"
        >
          A
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          disabled={hydrated && textSize === TEXT_SIZES[TEXT_SIZES.length - 1]}
          className={cn(btn, "disabled:opacity-40")}
          aria-label="Increase text size"
        >
          A<span aria-hidden="true">+</span>
        </button>
      </div>

      <span className="mx-1 h-4 w-px bg-ink-300" aria-hidden="true" />

      <button
        type="button"
        onClick={toggleContrast}
        className={btn}
        aria-pressed={hydrated ? highContrast : undefined}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          className="mr-1"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
        </svg>
        High contrast
      </button>
    </div>
  );
}

/**
 * Runs before first paint to restore saved preferences. Injected as an inline script
 * so there is no flash. Kept tiny and dependency-free on purpose.
 */
export const accessibilityBootScript = `
(function(){try{
  var r=document.documentElement;
  var t=localStorage.getItem("${STORAGE_TEXT}");
  if(t&&t!=="md"&&["sm","lg","xl"].indexOf(t)>-1){r.dataset.textSize=t;}
  if(localStorage.getItem("${STORAGE_CONTRAST}")==="high"){r.dataset.contrast="high";}
}catch(e){}})();
`.trim();
