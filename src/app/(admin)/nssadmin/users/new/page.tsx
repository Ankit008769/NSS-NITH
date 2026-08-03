import type { Metadata } from "next";

import { NewUserForm } from "@/components/admin/new-user-form";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireUser } from "@/lib/auth/guard";

export const metadata: Metadata = { title: "Add a user" };

export default async function NewUserPage() {
  await requireUser("SUPER_ADMIN");
  return (
    <>
      <AdminPageHeader
        title="Add a user"
        crumbs={[{ label: "Users & roles", href: "/nssadmin/users" }, { label: "Add" }]}
      />
      <NewUserForm />
    </>
  );
}
