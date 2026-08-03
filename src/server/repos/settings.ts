import "server-only";

import { cache } from "react";

import { siteConfig } from "@/lib/site-config";
import {
  parseSetting,
  type SettingKey,
  type SettingValues,
} from "@/server/admin/settings-schema";
import { prisma } from "@/server/db";

/**
 * Reads a site setting.
 *
 * Follows the same rule as the rest of the repository layer: if the database is
 * unavailable the site must still render (docs/00-PLAN.md, zero-service
 * fallback). Here that means falling back to the schema defaults rather than to
 * a snapshot — an emergency banner that cannot be read should be *absent*, never
 * a crash and never a stale alert left showing after the emergency has passed.
 */
export const getSetting = cache(
  async <K extends SettingKey>(key: K): Promise<SettingValues[K]> => {
    try {
      if (!prisma) return parseSetting(key, {});

      const row = await prisma.siteSetting.findUnique({ where: { key } });
      return parseSetting(key, row?.value);
    } catch (error) {
      console.error(`[settings] could not read "${key}", using defaults`, error);
      return parseSetting(key, {});
    }
  },
);

/**
 * Contact details, resolved over the built-in defaults.
 *
 * A blank field in the settings store means "not set", not "show nothing" — the
 * footer must never end up with an empty address block because someone cleared a
 * box. So `lib/site-config.ts` remains the floor, and a setting only ever
 * overrides it.
 */
export const getContact = cache(async () => {
  const s = await getSetting("contact");
  return {
    office: s.officeName || siteConfig.contact.office,
    address: s.address || siteConfig.contact.address,
    email: s.email || siteConfig.contact.email,
    phone: s.phone || siteConfig.contact.phone,
    officeHours: s.officeHours,
    mapUrl: s.mapUrl,
  };
});

/** Only the networks that have actually been filled in are returned. */
export const getSocials = cache(async () => {
  const s = await getSetting("socials");
  return (
    [
      { label: "Instagram", href: s.instagram },
      { label: "Facebook", href: s.facebook },
      { label: "YouTube", href: s.youtube },
      { label: "LinkedIn", href: s.linkedin },
    ] as const
  ).filter((link) => link.href.startsWith("https://"));
});
