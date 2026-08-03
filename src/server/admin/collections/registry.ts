import "server-only";

import { revalidatePath } from "next/cache";

import { slugify, uniqueSlug } from "@/lib/slug";
import { requireDb } from "@/server/db";

import type { CollectionDef } from "./types";

/**
 * The six declarative collections. See ./types.ts for why they share one
 * implementation.
 */

const str = (v: unknown): string => String(v ?? "").trim();
const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.floor(n) : 0;
};
const bool = (v: unknown): boolean => v === true || v === "on" || v === "true";
const list = (v: unknown): string[] =>
  String(v ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
const paras = (v: unknown): string[] =>
  String(v ?? "")
    .split(/\n{2,}/)
    .map((s) => s.trim().replace(/\s*\n\s*/g, " "))
    .filter(Boolean);
const dateOrNull = (v: unknown): Date | null => {
  const s = str(v);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

/**
 * A 24×24 outline path, used when an editor leaves the icon blank. A missing
 * `iconPath` would render an invisible SVG, which looks like a broken page
 * rather than a missing setting.
 */
const FALLBACK_ICON = "M12 2 2 7l10 5 10-5-10-5Zm0 8L2 15l10 5 10-5-10-5Z";

export const COLLECTIONS: CollectionDef[] = [
  {
    key: "wings",
    label: "Programme wings",
    singular: "wing",
    description:
      "The thematic wings that events are grouped under. Each one gets its own page at /programmes/<address>.",
    minRole: "EDITOR",
    entity: "Wing",
    revalidate: () => {
      revalidatePath("/programmes");
      revalidatePath("/");
    },
    fields: [
      { name: "name", label: "Name", kind: "text", required: true, max: 120 },
      {
        name: "tagline",
        label: "Tagline",
        kind: "text",
        required: true,
        max: 200,
        hint: "One line, shown under the name on the programmes page.",
      },
      {
        name: "description",
        label: "Description",
        kind: "paragraphs",
        hint: "Leave a blank line between paragraphs.",
      },
      {
        name: "objectives",
        label: "Objectives",
        kind: "lines",
        hint: "One objective per line.",
      },
      {
        name: "iconPath",
        label: "Icon path data",
        kind: "iconPath",
        hint: "SVG path drawn at 24×24. Leave blank for a generic icon — the site ships no icon library.",
      },
      { name: "order", label: "Sort order", kind: "number" },
      { name: "isActive", label: "Show on the public site", kind: "checkbox" },
    ],
    adapter: {
      async list() {
        const rows = await requireDb().wing.findMany({
          orderBy: [{ order: "asc" }, { name: "asc" }],
          select: { id: true, name: true, tagline: true, order: true, isActive: true },
        });
        return rows.map((r) => ({
          id: r.id,
          primary: r.name,
          secondary: r.tagline,
          order: r.order,
          isActive: r.isActive,
        }));
      },
      async get(id) {
        const w = await requireDb().wing.findUnique({ where: { id } });
        if (!w) return null;
        return {
          ...w,
          description: w.description.join("\n\n"),
          objectives: w.objectives.join("\n"),
        };
      },
      async create(v) {
        const db = requireDb();
        const taken = new Set(
          (await db.wing.findMany({ select: { slug: true } })).map((w) => w.slug),
        );
        return db.wing.create({
          data: {
            slug: uniqueSlug(slugify(str(v["name"])), taken),
            name: str(v["name"]),
            tagline: str(v["tagline"]),
            description: paras(v["description"]),
            objectives: list(v["objectives"]),
            iconPath: str(v["iconPath"]) || FALLBACK_ICON,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
          select: { id: true },
        });
      },
      async update(id, v) {
        // The slug is not editable: /programmes/<slug> may already be linked from
        // a circular or a WhatsApp forward.
        await requireDb().wing.update({
          where: { id },
          data: {
            name: str(v["name"]),
            tagline: str(v["tagline"]),
            description: paras(v["description"]),
            objectives: list(v["objectives"]),
            iconPath: str(v["iconPath"]) || FALLBACK_ICON,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
        });
      },
      async remove(id) {
        await requireDb().wing.delete({ where: { id } });
      },
    },
  },

  {
    key: "hero-slides",
    label: "Home page banner",
    singular: "slide",
    description:
      "The rotating banner at the top of the home page. Keep it to two or three slides — every extra one pushes the notices further down.",
    minRole: "EDITOR",
    entity: "HeroSlide",
    revalidate: () => revalidatePath("/"),
    fields: [
      { name: "headline", label: "Headline", kind: "text", required: true, max: 120 },
      { name: "subhead", label: "Sub-heading", kind: "text", required: true, max: 250 },
      { name: "ctaLabel", label: "Button label", kind: "text", max: 60 },
      {
        name: "ctaHref",
        label: "Button link",
        kind: "text",
        hint: "A path like /join, or a full https:// address.",
      },
      { name: "order", label: "Sort order", kind: "number" },
      { name: "isActive", label: "Show this slide", kind: "checkbox" },
    ],
    adapter: {
      async list() {
        const rows = await requireDb().heroSlide.findMany({
          orderBy: { order: "asc" },
        });
        return rows.map((r) => ({
          id: r.id,
          primary: r.headline,
          secondary: r.subhead,
          order: r.order,
          isActive: r.isActive,
        }));
      },
      get: (id) => requireDb().heroSlide.findUnique({ where: { id } }),
      create: (v) =>
        requireDb().heroSlide.create({
          data: {
            headline: str(v["headline"]),
            subhead: str(v["subhead"]),
            ctaLabel: str(v["ctaLabel"]) || null,
            ctaHref: str(v["ctaHref"]) || null,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
          select: { id: true },
        }),
      async update(id, v) {
        await requireDb().heroSlide.update({
          where: { id },
          data: {
            headline: str(v["headline"]),
            subhead: str(v["subhead"]),
            ctaLabel: str(v["ctaLabel"]) || null,
            ctaHref: str(v["ctaHref"]) || null,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
        });
      },
      async remove(id) {
        await requireDb().heroSlide.delete({ where: { id } });
      },
    },
  },

  {
    key: "stats",
    label: "Home page counters",
    singular: "counter",
    description:
      "The figures shown on the home page. Update them after a camp or a drive so the numbers stay honest.",
    minRole: "EDITOR",
    entity: "StatCounter",
    revalidate: () => revalidatePath("/"),
    fields: [
      { name: "label", label: "Label", kind: "text", required: true, max: 80 },
      { name: "value", label: "Value", kind: "number", required: true },
      {
        name: "suffix",
        label: "Suffix",
        kind: "text",
        max: 10,
        hint: "For example + or hrs.",
      },
      { name: "iconPath", label: "Icon path data", kind: "iconPath" },
      { name: "order", label: "Sort order", kind: "number" },
      { name: "isActive", label: "Show this counter", kind: "checkbox" },
    ],
    adapter: {
      async list() {
        const rows = await requireDb().statCounter.findMany({
          orderBy: { order: "asc" },
        });
        return rows.map((r) => ({
          id: r.id,
          primary: r.label,
          secondary: `${r.value}${r.suffix ?? ""}`,
          order: r.order,
          isActive: r.isActive,
        }));
      },
      get: (id) => requireDb().statCounter.findUnique({ where: { id } }),
      create: (v) =>
        requireDb().statCounter.create({
          data: {
            label: str(v["label"]),
            value: num(v["value"]),
            suffix: str(v["suffix"]) || null,
            iconPath: str(v["iconPath"]) || FALLBACK_ICON,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
          select: { id: true },
        }),
      async update(id, v) {
        await requireDb().statCounter.update({
          where: { id },
          data: {
            label: str(v["label"]),
            value: num(v["value"]),
            suffix: str(v["suffix"]) || null,
            iconPath: str(v["iconPath"]) || FALLBACK_ICON,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
        });
      },
      async remove(id) {
        await requireDb().statCounter.delete({ where: { id } });
      },
    },
  },

  {
    key: "achievements",
    label: "Achievements",
    singular: "achievement",
    description: "Awards and recognitions, shown on the home page and at /achievements.",
    minRole: "EDITOR",
    entity: "Achievement",
    revalidate: () => {
      revalidatePath("/");
      revalidatePath("/achievements");
    },
    fields: [
      { name: "title", label: "Title", kind: "text", required: true, max: 200 },
      { name: "description", label: "Description", kind: "textarea", required: true },
      { name: "date", label: "Date", kind: "date" },
      { name: "link", label: "Link", kind: "url", hint: "Optional. Full https:// address." },
      { name: "order", label: "Sort order", kind: "number" },
      { name: "isActive", label: "Show on the public site", kind: "checkbox" },
    ],
    adapter: {
      async list() {
        const rows = await requireDb().achievement.findMany({
          orderBy: [{ order: "asc" }, { date: "desc" }],
        });
        return rows.map((r) => ({
          id: r.id,
          primary: r.title,
          secondary: r.description.slice(0, 90),
          order: r.order,
          isActive: r.isActive,
        }));
      },
      get: (id) => requireDb().achievement.findUnique({ where: { id } }),
      create: (v) =>
        requireDb().achievement.create({
          data: {
            title: str(v["title"]),
            description: str(v["description"]),
            date: dateOrNull(v["date"]),
            link: str(v["link"]) || null,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
          select: { id: true },
        }),
      async update(id, v) {
        await requireDb().achievement.update({
          where: { id },
          data: {
            title: str(v["title"]),
            description: str(v["description"]),
            date: dateOrNull(v["date"]),
            link: str(v["link"]) || null,
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
        });
      },
      async remove(id) {
        await requireDb().achievement.delete({ where: { id } });
      },
    },
  },

  {
    key: "faqs",
    label: "Frequently asked questions",
    singular: "question",
    description: "Shown at /faqs. Answer what the office is actually asked, not what sounds official.",
    minRole: "EDITOR",
    entity: "Faq",
    revalidate: () => revalidatePath("/faqs"),
    fields: [
      { name: "question", label: "Question", kind: "text", required: true, max: 300 },
      { name: "answer", label: "Answer", kind: "textarea", required: true },
      { name: "order", label: "Sort order", kind: "number" },
      { name: "isActive", label: "Show this question", kind: "checkbox" },
    ],
    adapter: {
      async list() {
        const rows = await requireDb().faq.findMany({ orderBy: { order: "asc" } });
        return rows.map((r) => ({
          id: r.id,
          primary: r.question,
          secondary: r.answer.slice(0, 90),
          order: r.order,
          isActive: r.isActive,
        }));
      },
      get: (id) => requireDb().faq.findUnique({ where: { id } }),
      create: (v) =>
        requireDb().faq.create({
          data: {
            question: str(v["question"]),
            answer: str(v["answer"]),
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
          select: { id: true },
        }),
      async update(id, v) {
        await requireDb().faq.update({
          where: { id },
          data: {
            question: str(v["question"]),
            answer: str(v["answer"]),
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
        });
      },
      async remove(id) {
        await requireDb().faq.delete({ where: { id } });
      },
    },
  },

  {
    key: "links",
    label: "Important links",
    singular: "link",
    description:
      "External links in the footer and the Important Links block — the ministry, the institute, MyGov and so on.",
    minRole: "EDITOR",
    entity: "ImportantLink",
    revalidate: () => revalidatePath("/", "layout"),
    fields: [
      { name: "label", label: "Label", kind: "text", required: true, max: 120 },
      { name: "href", label: "Address", kind: "text", required: true },
      {
        name: "group",
        label: "Group",
        kind: "select",
        options: [
          { value: "important", label: "Important links" },
          { value: "government", label: "Government" },
          { value: "institute", label: "Institute" },
          { value: "footer", label: "Footer" },
        ],
      },
      { name: "order", label: "Sort order", kind: "number" },
      { name: "isActive", label: "Show this link", kind: "checkbox" },
    ],
    adapter: {
      async list() {
        const rows = await requireDb().importantLink.findMany({
          orderBy: [{ group: "asc" }, { order: "asc" }],
        });
        return rows.map((r) => ({
          id: r.id,
          primary: r.label,
          secondary: `${r.group} · ${r.href}`,
          order: r.order,
          isActive: r.isActive,
        }));
      },
      get: (id) => requireDb().importantLink.findUnique({ where: { id } }),
      create: (v) =>
        requireDb().importantLink.create({
          data: {
            label: str(v["label"]),
            href: str(v["href"]),
            group: str(v["group"]) || "important",
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
          select: { id: true },
        }),
      async update(id, v) {
        await requireDb().importantLink.update({
          where: { id },
          data: {
            label: str(v["label"]),
            href: str(v["href"]),
            group: str(v["group"]) || "important",
            order: num(v["order"]),
            isActive: bool(v["isActive"]),
          },
        });
      },
      async remove(id) {
        await requireDb().importantLink.delete({ where: { id } });
      },
    },
  },
];

export function findCollection(key: string): CollectionDef | undefined {
  return COLLECTIONS.find((c) => c.key === key);
}
