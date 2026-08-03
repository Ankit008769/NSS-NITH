import type { Metadata } from "next";

import { EventForm } from "@/components/admin/event-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "New event" };

export default async function NewEventPage() {
  await requireUser();
  const wings = await requireDb().wing.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    select: { id: true, name: true },
  });

  return (
    <>
      <AdminPageHeader
        title="New event"
        crumbs={[{ label: "Events", href: "/nssadmin/events" }, { label: "New" }]}
        lead="Saved as a draft. Publish it when the details are settled."
      />
      <EventForm
        mode="create"
        wings={wings}
        initial={{
          slug: "", title: "", summary: "", body: "", wingId: "", venue: "",
          startAt: "", endAt: "", isAllDay: false, registrationUrl: "",
          registrationDeadline: "", volunteersCount: "", beneficiaries: "",
          coverAlt: "", isDraft: true,
        }}
      />
    </>
  );
}
