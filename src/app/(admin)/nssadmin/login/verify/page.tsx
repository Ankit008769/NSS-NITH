import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { VerifyForm } from "@/components/admin/verify-form";
import { getPendingUserId, getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Two-factor authentication" };

export default async function VerifyPage() {
  if (await getSessionUser()) redirect("/nssadmin");
  // No pending login means someone arrived here directly — send them to step one.
  if (!(await getPendingUserId())) redirect("/nssadmin/login");
  return <VerifyForm />;
}
