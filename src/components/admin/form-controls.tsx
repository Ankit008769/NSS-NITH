"use client";

import { useFormStatus } from "react-dom";

import { cn } from "@/lib/utils";

/**
 * Shared admin form furniture. Everything here is deliberately plain: the admin
 * panel is a tool for the NSS office, so legibility and keyboard behaviour matter
 * more than visual invention.
 */

export function SubmitButton({
  children,
  pendingLabel,
  className,
  variant = "primary",
  disabled = false,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  const styles = {
    primary: "bg-navy-600 text-paper hover:bg-navy-700",
    secondary: "border border-ink-300 bg-paper text-ink-900 hover:bg-ink-100",
    danger: "bg-red-600 text-paper hover:bg-red-700",
  }[variant];

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      // aria-busy tells a screen reader the control is working; the visible label
      // change tells everyone else.
      aria-busy={pending}
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-md px-5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
        styles,
        className,
      )}
    >
      {pending ? (pendingLabel ?? "Working…") : children}
    </button>
  );
}

export function Field({
  label,
  name,
  hint,
  error,
  children,
  required,
}: {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div className="mb-4">
      <label htmlFor={name} className="block font-medium text-ink-900">
        {label}
        {required && (
          <span className="ml-1 text-red-600" aria-hidden="true">
            *
          </span>
        )}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-ink-500">
          {hint}
        </p>
      )}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "min-h-11 w-full rounded-md border border-ink-300 bg-paper px-3 text-body text-ink-900 placeholder:text-ink-500";

/**
 * Errors are announced, not just coloured — a screen-reader user filling in a
 * form must be told the submission failed without having to go hunting.
 */
export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="mb-4 rounded-md border border-red-600 bg-red-100 px-4 py-3 text-sm font-medium text-red-800"
    >
      {children}
    </div>
  );
}

export function FormNotice({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="status"
      className="mb-4 rounded-md border border-navy-300 bg-navy-50 px-4 py-3 text-sm text-navy-800"
    >
      {children}
    </div>
  );
}
