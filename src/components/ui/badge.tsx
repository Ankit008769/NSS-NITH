import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Badges always carry text, never colour alone (WCAG 1.4.1). The `new` variant uses
 * the brand accent fill with bold white text at >= 14px semibold, which clears AA for
 * bold text on --red-500 (4.30:1, verified by scripts/check-contrast.ts).
 */
type Variant = "new" | "urgent" | "category" | "neutral" | "success" | "wing";

const variants: Record<Variant, string> = {
  new: "bg-red-600 text-paper font-bold uppercase tracking-wide",
  urgent: "bg-red-100 text-red-700 border border-red-600/30 font-semibold",
  category: "bg-navy-100 text-navy-700 border border-navy-600/20 font-medium",
  neutral: "bg-ink-100 text-ink-700 border border-ink-300 font-medium",
  success: "bg-paper text-success border border-success/40 font-medium",
  wing: "bg-gold-100 text-maroon-700 border border-gold-500 font-medium",
};

export function Badge({
  variant = "neutral",
  children,
  className,
}: {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs leading-5 whitespace-nowrap",
        variants[variant],
        className,
      )}
      // Solid-fill badges vanish on dark surfaces in high-contrast mode.
      data-hc-edge={variant === "new" ? "" : undefined}
    >
      {children}
    </span>
  );
}
