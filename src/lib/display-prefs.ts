"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Text-size and contrast preferences.
 *
 * The source of truth is `<html>`'s data attributes, which the inline boot script in
 * app/layout.tsx sets before first paint from localStorage. That makes the document
 * element an external store, so the components read it with `useSyncExternalStore`
 * rather than copying it into React state inside an effect.
 */

export const TEXT_SIZES = ["sm", "md", "lg", "xl"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export const STORAGE_TEXT = "nss:text-size";
export const STORAGE_CONTRAST = "nss:contrast";

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Another tab changing the preference should update this one too.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_TEXT || e.key === STORAGE_CONTRAST) {
      applyFromStorage();
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function emit() {
  for (const listener of listeners) listener();
}

function isTextSize(value: string | undefined): value is TextSize {
  return TEXT_SIZES.includes(value as TextSize);
}

function readTextSize(): TextSize {
  const value = document.documentElement.dataset.textSize;
  return isTextSize(value) ? value : "md";
}

function readContrast(): boolean {
  return document.documentElement.dataset.contrast === "high";
}

function applyFromStorage() {
  try {
    const root = document.documentElement;
    const size = window.localStorage.getItem(STORAGE_TEXT);
    if (isTextSize(size ?? undefined) && size !== "md") {
      root.dataset.textSize = size as TextSize;
    } else {
      delete root.dataset.textSize;
    }
    if (window.localStorage.getItem(STORAGE_CONTRAST) === "high") {
      root.dataset.contrast = "high";
    } else {
      delete root.dataset.contrast;
    }
  } catch {
    // Storage unavailable (private browsing) — keep whatever is on the element.
  }
}

export function useTextSize(): [TextSize, (next: TextSize) => void] {
  const value = useSyncExternalStore<TextSize>(
    subscribe,
    readTextSize,
    () => "md", // server snapshot — must match the pre-script markup
  );

  const set = useCallback((next: TextSize) => {
    const root = document.documentElement;
    if (next === "md") {
      delete root.dataset.textSize;
    } else {
      root.dataset.textSize = next;
    }
    try {
      window.localStorage.setItem(STORAGE_TEXT, next);
    } catch {
      // Preference still applies for this page view.
    }
    emit();
  }, []);

  return [value, set];
}

export function useHighContrast(): [boolean, () => void] {
  const value = useSyncExternalStore<boolean>(subscribe, readContrast, () => false);

  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next = !readContrast();
    if (next) {
      root.dataset.contrast = "high";
    } else {
      delete root.dataset.contrast;
    }
    try {
      window.localStorage.setItem(STORAGE_CONTRAST, next ? "high" : "normal");
    } catch {
      // See above.
    }
    emit();
  }, []);

  return [value, toggle];
}

/**
 * True once the client has taken over. Used to avoid rendering a `disabled` or
 * `aria-pressed` value on the server that would not match the restored preference.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
