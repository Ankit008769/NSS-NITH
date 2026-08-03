import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireUser } from "@/lib/auth/guard";
import {
  SETTING_GROUPS,
  SETTING_KEYS,
} from "@/server/admin/settings-schema";
import { getSetting } from "@/server/repos/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireUser("SUPER_ADMIN");

  const values = Object.fromEntries(
    await Promise.all(SETTING_KEYS.map(async (k) => [k, await getSetting(k)] as const)),
  ) as Record<string, Record<string, unknown>>;

  return (
    <>
      <AdminPageHeader
        title="Settings"
        crumbs={[{ label: "Settings" }]}
        lead="Site-wide details that appear in the header, footer and contact page."
      />

      {SETTING_KEYS.map((key) => {
        const group = SETTING_GROUPS[key];
        return (
          <SettingsForm
            key={key}
            settingKey={key}
            label={group.label}
            description={group.description}
            fields={group.fields}
            values={values[key] ?? {}}
          />
        );
      })}
    </>
  );
}
