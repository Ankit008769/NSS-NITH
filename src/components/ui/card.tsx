import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Institutional card: 1px border, 6px radius, barely-there shadow. Deliberately not
 * the floaty high-radius SaaS card — see the "what we reject" list in docs/01 §1.
 */
export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "li";
}) {
  return (
    <Tag
      className={cn(
        "rounded-md border border-ink-300 bg-paper shadow-card",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("p-4 sm:p-5", className)}>{children}</div>;
}

/**
 * Section heading with the navy rule that runs through the whole site. `action` is
 * the "View all" link that sits opposite the title.
 */
export function SectionHeading({
  title,
  action,
  id,
  level = 2,
}: {
  title: string;
  action?: ReactNode;
  id?: string;
  level?: 2 | 3;
}) {
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b-2 border-navy-600 pb-2">
      <Tag id={id} className={level === 2 ? "text-h2" : "text-h3"}>
        {title}
      </Tag>
      {action}
    </div>
  );
}

/** Callout / notice box. `tone` maps to the semantic tokens, never colour alone. */
export function Callout({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "warning" | "urgent";
  title?: string;
  children: ReactNode;
}) {
  const tones = {
    info: "border-navy-600 bg-navy-50",
    warning: "border-warning bg-gold-100",
    urgent: "border-red-600 bg-red-100",
  } as const;

  return (
    <div className={cn("rounded-md border-l-4 p-4", tones[tone])}>
      {title && <p className="mb-1 font-semibold text-ink-900">{title}</p>}
      <div className="text-sm text-ink-700">{children}</div>
    </div>
  );
}
