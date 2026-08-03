"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { primaryNav } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/**
 * Primary navigation: mega-menu on >=1024px, full-screen drawer below.
 *
 * Keyboard contract (doc 04 §1):
 *   - every trigger is a real <button> with aria-expanded / aria-controls
 *   - Escape closes the open menu and returns focus to its trigger
 *   - clicking or tabbing outside closes it
 *   - the drawer traps focus while open and restores it on close
 * Menus open on click, not hover — hover-only menus are unusable by keyboard and
 * hostile on touch.
 */

export function PrimaryNav() {
  const pathname = usePathname();

  /**
   * Open state is stored together with the route it was opened on, so navigating
   * away closes the menu as a matter of derivation during render. Resetting it from
   * an effect on `pathname` would cause a cascading re-render.
   */
  const [openState, setOpenState] = useState<{ menu: string; path: string } | null>(
    null,
  );
  const [drawerState, setDrawerState] = useState<{ path: string } | null>(null);

  const openMenu = openState?.path === pathname ? openState.menu : null;
  const drawerOpen = drawerState?.path === pathname;

  const navRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const drawerTriggerRef = useRef<HTMLButtonElement>(null);

  const setOpenMenu = useCallback(
    (menu: string | null) => {
      setOpenState(menu ? { menu, path: pathname } : null);
    },
    [pathname],
  );

  const setDrawerOpen = useCallback(
    (open: boolean) => {
      setDrawerState(open ? { path: pathname } : null);
    },
    [pathname],
  );

  const closeMenu = useCallback(
    (restoreFocus = false) => {
      if (restoreFocus && openMenu) triggerRefs.current[openMenu]?.focus();
      setOpenMenu(null);
    },
    [openMenu, setOpenMenu],
  );

  // Escape closes whatever is open.
  useEffect(() => {
    if (!openMenu && !drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (openMenu) closeMenu(true);
      if (drawerOpen) {
        setDrawerOpen(false);
        drawerTriggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openMenu, drawerOpen, closeMenu, setDrawerOpen]);

  // Pointer or focus leaving the nav closes the mega-menu.
  useEffect(() => {
    if (!openMenu) return;
    const onOutside = (e: Event) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [openMenu, setOpenMenu]);

  // Focus trap for the mobile drawer.
  useEffect(() => {
    if (!drawerOpen) return;
    const node = drawerRef.current;
    if (!node) return;

    const selector =
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const first = node.querySelector<HTMLElement>(selector);
    first?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const focusables = Array.from(node.querySelectorAll<HTMLElement>(selector));
      if (focusables.length === 0) return;
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      if (!firstEl || !lastEl) return;

      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };

    node.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      node.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0] ?? href);

  return (
    <div ref={navRef} className="sticky top-0 z-40 bg-navy-600" data-print="hide">
      <nav aria-label="Primary" className="container-content">
        <div className="flex items-center justify-between">
          {/* ---------- Desktop ---------- */}
          <ul className="hidden items-center lg:flex">
            {primaryNav.map((group) => {
              const menuId = `menu-${group.label.replace(/\s+/g, "-").toLowerCase()}`;

              if (!group.items) {
                return (
                  <li key={group.label}>
                    <Link
                      href={group.href ?? "/"}
                      // A red fill on a navy bar is two blacks in high-contrast mode.
                      data-hc-edge={group.emphasis ? "" : undefined}
                      className={cn(
                        "my-1.5 ml-2 inline-flex min-h-11 items-center rounded-md px-4 font-semibold",
                        group.emphasis
                          ? "bg-red-600 text-paper hover:bg-red-700"
                          : "text-paper hover:bg-navy-700",
                      )}
                    >
                      {group.label}
                    </Link>
                  </li>
                );
              }

              const expanded = openMenu === group.label;
              return (
                <li key={group.label} className="relative">
                  <button
                    type="button"
                    ref={(el) => {
                      triggerRefs.current[group.label] = el;
                    }}
                    aria-expanded={expanded}
                    // Only reference the panel while it exists. The panel is
                    // conditionally rendered, and aria-controls pointing at a missing
                    // id is an ARIA validity failure (axe: aria-valid-attr-value).
                    aria-controls={expanded ? menuId : undefined}
                    onClick={() => setOpenMenu(expanded ? null : group.label)}
                    className={cn(
                      "inline-flex min-h-12 items-center gap-1.5 px-4 font-medium text-paper",
                      "border-b-4 hover:bg-navy-700",
                      expanded
                        ? "border-red-500 bg-navy-700"
                        : group.items.some((i) => isActive(i.href))
                          ? "border-red-500"
                          : "border-transparent",
                    )}
                  >
                    {group.label}
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      aria-hidden="true"
                      focusable="false"
                      className={cn(
                        "transition-transform duration-150",
                        expanded && "rotate-180",
                      )}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {expanded && (
                    <div
                      id={menuId}
                      className="absolute top-full left-0 z-50 w-[min(30rem,calc(100vw-4rem))] rounded-b-md border border-t-0 border-ink-300 bg-paper p-2 shadow-menu"
                    >
                      <ul>
                        {group.items.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              className="block rounded-sm px-3 py-2.5 hover:bg-navy-50"
                            >
                              <span className="font-semibold text-navy-700">
                                {item.label}
                              </span>
                              {item.description && (
                                <span className="mt-0.5 block text-sm text-ink-500">
                                  {item.description}
                                </span>
                              )}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* ---------- Mobile trigger ---------- */}
          <button
            type="button"
            ref={drawerTriggerRef}
            className="inline-flex min-h-12 items-center gap-2 px-1 font-semibold text-paper lg:hidden"
            aria-expanded={drawerOpen}
            aria-controls={drawerOpen ? "mobile-menu" : undefined}
            onClick={() => setDrawerOpen(!drawerOpen)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              focusable="false"
            >
              {drawerOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
            Menu
          </button>

          <Link
            href="/notices"
            className="inline-flex min-h-12 items-center px-1 text-sm font-medium text-paper lg:hidden"
          >
            Notices
          </Link>
        </div>
      </nav>

      {/* ---------- Mobile drawer ---------- */}
      {drawerOpen && (
        <div
          id="mobile-menu"
          ref={drawerRef}
          className="max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-navy-500 bg-navy-700 lg:hidden"
        >
          <nav aria-label="Primary, mobile" className="container-content py-3">
            <ul className="divide-y divide-navy-500">
              {primaryNav.map((group) => (
                <li key={group.label} className="py-2">
                  {group.items ? (
                    <>
                      <p className="px-1 py-1 text-xs font-bold tracking-widest text-navy-300 uppercase">
                        {group.label}
                      </p>
                      <ul>
                        {group.items.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              className="block min-h-11 rounded-sm px-1 py-2.5 text-paper hover:bg-navy-600"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <Link
                      href={group.href ?? "/"}
                      className={cn(
                        "block min-h-11 rounded-md px-3 py-2.5 text-center font-semibold",
                        group.emphasis
                          ? "bg-red-600 text-paper"
                          : "text-paper hover:bg-navy-600",
                      )}
                    >
                      {group.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
