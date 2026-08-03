import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/page-header";
import { PersonForm } from "@/components/admin/person-form";
import { can, requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Add a person" };

export default async function NewPersonPage() {
  const user = await requireUser();
  if (!can.editOthers(user)) {
    return (
      <p className="rounded-md border border-ink-300 bg-paper px-4 py-8 text-center text-ink-700">
        You do not have permission to edit the roster.
      </p>
    );
  }

  return (
    <>
      <AdminPageHeader
        title="Add a person"
        crumbs={[{ label: "People", href: "/nssadmin/people" }, { label: "Add" }]}
      />
      <PersonForm
        mode="create"
        initial={{
          name: "",
          role: "COUNCIL",
          designation: "",
          department: "",
          session: "",
          unit: "",
          branch: "",
          rollNumber: "",
          email: "",
          phone: "",
          order: 0,
          isPublic: true,
          showContact: false,
          photoAlt: "",
        }}
      />
    </>
  );
}
