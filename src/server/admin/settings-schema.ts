import { z } from "zod";

/**
 * The editable site settings.
 *
 * `SiteSetting` is a key/JSON store — flexible, but unchecked. So every key it
 * is allowed to hold is declared here with a schema, a default, and a field
 * list. A value that fails validation on read falls back to the defaults rather
 * than propagating a broken shape into a page render: a malformed settings row
 * must not be able to take the public site down.
 *
 * The field list also drives the admin form, so a new setting is one entry here
 * rather than a schema plus a form plus a save handler.
 */

export type SettingFieldKind = "text" | "textarea" | "url" | "checkbox";

export type SettingField = {
  name: string;
  label: string;
  kind: SettingFieldKind;
  hint?: string;
};

const emergencyStrip = z.object({
  isActive: z.boolean().default(false),
  message: z.string().trim().max(300).default(""),
  href: z.string().trim().max(300).default(""),
  linkLabel: z.string().trim().max(80).default(""),
});

const contact = z.object({
  officeName: z.string().trim().max(150).default("NSS Cell"),
  address: z.string().trim().max(400).default(""),
  email: z.string().trim().max(150).default(""),
  phone: z.string().trim().max(60).default(""),
  officeHours: z.string().trim().max(200).default(""),
  mapUrl: z.string().trim().max(500).default(""),
});

const socials = z.object({
  instagram: z.string().trim().max(300).default(""),
  facebook: z.string().trim().max(300).default(""),
  youtube: z.string().trim().max(300).default(""),
  linkedin: z.string().trim().max(300).default(""),
});

const enrolment = z.object({
  isOpen: z.boolean().default(false),
  session: z.string().trim().max(20).default(""),
  closesOn: z.string().trim().max(40).default(""),
  note: z.string().trim().max(300).default(""),
});

export const SETTING_GROUPS = {
  emergencyStrip: {
    schema: emergencyStrip,
    label: "Emergency notice",
    description:
      "A strip across the top of every page. For closures, exam changes, disaster response — not for routine announcements, which belong in Notices.",
    fields: [
      { name: "isActive", label: "Show the emergency notice", kind: "checkbox" },
      {
        name: "message",
        label: "Message",
        kind: "textarea",
        hint: "Keep it to one sentence people can read at a glance.",
      },
      { name: "href", label: "Link", kind: "text", hint: "Optional. A path like /notices/xyz." },
      { name: "linkLabel", label: "Link text", kind: "text" },
    ],
  },
  contact: {
    schema: contact,
    label: "Contact details",
    description: "Shown on the contact page and in the footer.",
    fields: [
      { name: "officeName", label: "Office name", kind: "text" },
      { name: "address", label: "Postal address", kind: "textarea" },
      { name: "email", label: "Email", kind: "text" },
      { name: "phone", label: "Phone", kind: "text" },
      { name: "officeHours", label: "Office hours", kind: "text" },
      { name: "mapUrl", label: "Map link", kind: "url" },
    ],
  },
  socials: {
    schema: socials,
    label: "Social media",
    description: "Leave a box empty to hide that link entirely.",
    fields: [
      { name: "instagram", label: "Instagram", kind: "url" },
      { name: "facebook", label: "Facebook", kind: "url" },
      { name: "youtube", label: "YouTube", kind: "url" },
      { name: "linkedin", label: "LinkedIn", kind: "url" },
    ],
  },
  enrolment: {
    schema: enrolment,
    label: "Volunteer enrolment",
    description:
      "Controls whether the join page accepts applications. Closing it leaves the page up with an explanation rather than removing it.",
    fields: [
      { name: "isOpen", label: "Accepting applications", kind: "checkbox" },
      { name: "session", label: "Session", kind: "text", hint: "For example 2026-27." },
      { name: "closesOn", label: "Closing date", kind: "text" },
      { name: "note", label: "Note", kind: "textarea" },
    ],
  },
} as const satisfies Record<
  string,
  {
    schema: z.ZodObject;
    label: string;
    description: string;
    fields: readonly SettingField[];
  }
>;

export type SettingKey = keyof typeof SETTING_GROUPS;

export type SettingValues = {
  [K in SettingKey]: z.infer<(typeof SETTING_GROUPS)[K]["schema"]>;
};

export const SETTING_KEYS = Object.keys(SETTING_GROUPS) as SettingKey[];

/** Parses a stored value, falling back to the schema's own defaults. */
export function parseSetting<K extends SettingKey>(
  key: K,
  raw: unknown,
): SettingValues[K] {
  const { schema } = SETTING_GROUPS[key];
  const result = schema.safeParse(raw ?? {});
  return (result.success ? result.data : schema.parse({})) as SettingValues[K];
}
