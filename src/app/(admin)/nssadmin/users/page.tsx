import type { Metadata } from "next";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/page-header";
import { UserRowCard } from "@/components/admin/user-rows";
import { requireUser } from "@/lib/auth/guard";
import { requireDb } from "@/server/db";

export const metadata: Metadata = { title: "Users & roles" };

export default async function UsersPage(props: {
  searchParams: Promise<{ created?: string }>;
}) {
  const me = await requireUser("SUPER_ADMIN");
  const { created } = await props.searchParams;

  const users = await requireDb().user.findMany({
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    select: {
      id: true, email: true, name: true, role: true,
      isActive: true, totpEnabled: true, lastLoginAt: true,
    },
  });

  return (
    <>
      <AdminPageHeader
        title="Users & roles"
        crumbs={[{ label: "Users & roles" }]}
        lead="Accounts are created here by the NSS office — there is no public sign-up. Everyone must set up an authenticator app on first sign-in."
        action={
          <Link
            href="/nssadmin/users/new"
            className="inline-flex min-h-11 items-center rounded-md bg-navy-600 px-5 font-semibold text-paper hover:bg-navy-700"
          >
            Add a user
          </Link>
        }
      />

      {created && (
        <p role="status" className="mb-4 rounded-md border border-success bg-paper px-4 py-3 text-sm font-medium text-success">
          Account created for {created}. Give them the temporary password in person —
          they will be asked to set up an authenticator when they first sign in.
        </p>
      )}

      <ul className="space-y-3">
        {users.map((u) => (
          <UserRowCard
            key={u.id}
            user={{
              id: u.id,
              email: u.email,
              name: u.name,
              role: u.role,
              isActive: u.isActive,
              totpEnabled: u.totpEnabled,
              lastLoginAt: u.lastLoginAt
                ? u.lastLoginAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
                : null,
              isSelf: u.id === me.id,
            }}
          />
        ))}
      </ul>
    </>
  );
}
