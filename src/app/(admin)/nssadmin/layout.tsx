import type { Metadata } from "next";

import { AdminSidebar } from "@/components/admin/sidebar";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | NSS NITH Admin" },
  // The admin panel must never be indexed, and must never leak a referrer.
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
};

/**
 * Admin chrome.
 *
 * Renders the sidebar only for a signed-in user, so the login screens are clean.
 * This is presentation, not protection — each admin page calls `requireUser()`
 * and each action calls `requireActor()`. See src/lib/auth/guard.ts.
 */
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getSessionUser();

  if (!user) {
    return (
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </main>
    );
  }

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <AdminSidebar user={user} />
      <main id="main" className="min-w-0 flex-1 bg-ink-50 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
