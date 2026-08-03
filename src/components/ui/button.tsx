import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Usage doctrine (docs/01 §4): navy carries the site; red gets ONE job per view.
 * `accent` is the single primary CTA on a page — if you reach for a second one,
 * one of them should be `primary` or a link.
 */
type Variant = "primary" | "accent" | "secondary" | "ghost" | "onDark";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold " +
  "transition-colors duration-150 ease-out disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-navy-600 text-paper hover:bg-navy-700",
  accent: "bg-red-600 text-paper hover:bg-red-700",
  secondary:
    "border border-navy-600 bg-paper text-navy-600 hover:bg-navy-50 hover:text-navy-700",
  ghost: "text-navy-600 hover:bg-navy-50",
  onDark: "border border-paper/40 bg-transparent text-paper hover:bg-paper/10",
};

const sizes: Record<Size, string> = {
  // Touch targets stay >= 44px tall at md and lg (WCAG 2.5.5 / doc 04 §1).
  sm: "min-h-9 px-3 py-1.5 text-sm",
  md: "min-h-11 px-4 py-2 text-body",
  lg: "min-h-12 px-6 py-2.5 text-body",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

/**
 * Filled variants need a hard edge in high-contrast mode, where every fill collapses
 * to black or white — see the `data-hc-edge` rule in globals.css.
 */
const isFilled = (variant: Variant) =>
  variant === "primary" || variant === "accent";

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: CommonProps & ComponentProps<"button">) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      data-hc-edge={isFilled(variant) ? "" : undefined}
      {...props}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  href,
  ...props
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      className={cn(base, variants[variant], sizes[size], className)}
      data-hc-edge={isFilled(variant) ? "" : undefined}
      {...props}
    >
      {children}
    </Link>
  );
}
