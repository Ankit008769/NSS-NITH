import type { Role } from "@/generated/prisma/enums";

/**
 * Field-descriptor-driven collections.
 *
 * Six of the site's editable surfaces — wings, FAQs, stat counters,
 * achievements, hero slides and important links — are the same shape: a small,
 * ordered list of records with an on/off switch. Writing six near-identical
 * list pages, six forms and six sets of actions would be six places to fix
 * every future bug.
 *
 * Instead each one declares its fields and a *typed* adapter holding its actual
 * Prisma calls. The UI and the actions are generic; the database access is not,
 * so nothing here relies on indexing the Prisma client by a string.
 */

export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "url"
  | "checkbox"
  | "date"
  | "select"
  /** Newline-separated input stored as `String[]` — one entry per line. */
  | "lines"
  /** Blank-line-separated input stored as `String[]` — one entry per paragraph. */
  | "paragraphs"
  /** Inline SVG path data, drawn at 24×24. */
  | "iconPath";

export type FieldDef = {
  name: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  required?: boolean;
  max?: number;
  /** For `select`. */
  options?: readonly { value: string; label: string }[];
};

/** One row as the generic list page needs it. */
export type CollectionRow = {
  id: string;
  primary: string;
  secondary?: string;
  order?: number;
  isActive?: boolean;
};

/**
 * The only part that touches the database. Each collection supplies concrete,
 * fully typed Prisma calls — no dynamic model lookup, so a schema change is a
 * compile error rather than a runtime surprise.
 */
export type CollectionAdapter = {
  list(): Promise<CollectionRow[]>;
  get(id: string): Promise<Record<string, unknown> | null>;
  create(values: Record<string, unknown>): Promise<{ id: string }>;
  update(id: string, values: Record<string, unknown>): Promise<void>;
  remove(id: string): Promise<void>;
};

export type CollectionDef = {
  /** URL segment under /nssadmin/site/. */
  key: string;
  label: string;
  singular: string;
  description: string;
  /** Minimum role required to edit. */
  minRole: Role;
  /** Audit `entity` value. */
  entity: string;
  fields: FieldDef[];
  adapter: CollectionAdapter;
  /** Public paths to refresh after a change. */
  revalidate: () => void;
};
