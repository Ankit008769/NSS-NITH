"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { NssEmblem } from "@/components/brand/emblems";
import type { SessionUser } from "@/lib/auth/session";
import { logoutAction } from "@/server/admin/actions/auth";
import { cn } from "@/lib/utils";

type NavGroup = {
  heading: string;
  items: { href: string; label: string; minRole?: SessionUser["role"] }[];
};

const RANK: Record<SessionUser["role"], number> = {
  CONTRIBUTOR: 1,
  EDITOR: 2,
  PROGRAMME_OFFICER: 3,
  SUPER_ADMIN: 4,
};

const GROUPS: NavGroup[] = [
  {
    heading: "Content",
    items: [
      { href: "/nssadmin", label: "Dashboard" },
      { href: "/nssadmin/notices", label: "Notices" },
      { href: "/nssadmin/events", label: "Events" },
      { href: "/nssadmin/people", label: "People" },
    ],
  },
  {
    heading: "Site",
    items: [
      { href: "/nssadmin/site", label: "Site content" },
      { href: "/nssadmin/pages", label: "Pages" },
      { href: "/nssadmin/documents", label: "Reports & documents" },
    ],
  },
  {
    heading: "Media",
    items: [
      { href: "/nssadmin/media", label: "Media library" },
      { href: "/nssadmin/albums", label: "Gallery albums" },
    ],
  },
  {
    heading: "Administration",
    items: [
      { href: "/nssadmin/inbox", label: "Inbox", minRole: "PROGRAMME_OFFICER" },
      { href: "/nssadmin/audit", label: "Audit log", minRole: "PROGRAMME_OFFICER" },
      { href: "/nssadmin/settings", label: "Settings", minRole: "SUPER_ADMIN" },
      { href: "/nssadmin/users", label: "Users & roles", minRole: "SUPER_ADMIN" },
    ],
  },
];

const ROLE_LABEL: Record<SessionUser["role"], string> = {
  SUPER_ADMIN: "Super administrator",
  PROGRAMME_OFFICER: "Programme Officer",
  EDITOR: "Editor",
  CONTRIBUTOR: "Contributor",
};

export function AdminSidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  // Derived from the pathname during render rather than closed in an effect, so
  // navigating closes the drawer without a second render pass.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;

  return (
    <>
      {/* Mobile bar */}
      <div className="flex items-center justify-between border-b border-ink-300 bg-navy-900 px-4 py-3 lg:hidden">
        <Link href="/nssadmin" className="flex items-center gap-2 text-paper">
          <NssEmblem size={22} className="shrink-0" />
          <span className="font-serif font-semibold">NSS Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpenedAt(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="admin-nav"
          className="min-h-11 rounded-md border border-navy-700 px-3 text-sm font-semibold text-paper"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav
        id="admin-nav"
        aria-label="Admin sections"
        className={cn(
          "shrink-0 border-ink-300 bg-navy-900 lg:block lg:w-64 lg:border-r",
          open ? "block" : "hidden",
        )}
      >
        <div className="hidden items-center gap-2 px-5 py-5 text-paper lg:flex">
          <NssEmblem size={26} className="shrink-0" />
          <span className="font-serif text-h4 font-semibold">NSS Admin</span>
        </div>

        <div className="px-3 pb-4">
          {GROUPS.map((group) => {
            const visible = group.items.filter(
              (i) => !i.minRole || RANK[user.role] >= RANK[i.minRole],
            );
            if (visible.length === 0) return null;
            return (
              <div key={group.heading} className="mb-5">
                <h2 className="px-2 text-xs font-bold tracking-wider text-paper/50 uppercase">
                  {group.heading}
                </h2>
                <ul className="mt-1.5 space-y-0.5">
                  {visible.map((item) => {
                    const active =
                      item.href === "/nssadmin"
                        ? pathname === "/nssadmin"
                        : pathname.startsWith(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-11 items-center rounded-md px-2 text-sm font-medium",
                            active
                              ? "bg-navy-600 text-paper"
                              : "text-paper/80 hover:bg-navy-800 hover:text-paper",
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-auto border-t border-navy-800 px-5 py-4">
          <p className="text-sm font-semibold text-paper">{user.name}</p>
          <p className="text-xs text-paper/60">{ROLE_LABEL[user.role]}</p>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="min-h-11 text-sm font-semibold text-paper/80 underline hover:text-paper"
            >
              Sign out
            </button>
          </form>
          <Link
            href="/"
            className="mt-2 block text-xs text-paper/60 underline hover:text-paper"
          >
            View public website
          </Link>
        </div>
      </nav>
    </>
  );
}
