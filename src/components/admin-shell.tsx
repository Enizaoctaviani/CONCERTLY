"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { logoutAction } from "@/app/actions/auth";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "dashboard", exact: true },
  {
    href: "/admin/konser",
    label: "Kelola Konser",
    icon: "music_note",
    exact: false,
  },
  {
    href: "/admin/reservasi",
    label: "Kelola Reservasi",
    icon: "receipt_long",
    exact: false,
  },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (item: (typeof NAV)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <header className="lg:hidden sticky top-0 z-40 bg-surface-container-low border-b border-outline-variant px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-neon-violet"
            aria-hidden="true"
          >
            confirmation_number
          </span>
          <span className="font-headline text-title-md text-on-surface">
            CONCERTLY
          </span>
          <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
            Admin
          </span>
        </div>
        <button
          type="button"
          aria-label="Buka menu admin"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="w-10 h-10 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface"
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            {open ? "close" : "menu"}
          </span>
        </button>
      </header>

      {open ? (
        <nav className="lg:hidden bg-surface-container-low border-b border-outline-variant px-4 py-3 flex flex-col gap-1.5">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={
                isActive(item)
                  ? "flex items-center gap-3 px-3.5 py-2.5 rounded-md bg-primary text-on-primary"
                  : "flex items-center gap-3 px-3.5 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              }
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="text-label-lg">{item.label}</span>
            </Link>
          ))}
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                logout
              </span>
              <span className="text-label-lg">Keluar</span>
            </button>
          </form>
        </nav>
      ) : null}

      <aside className="hidden lg:flex w-64 shrink-0 bg-surface-container-low border-r border-outline-variant min-h-screen flex-col justify-between p-5">
        <div className="flex flex-col gap-8">
          <Link href="/admin" className="flex items-center gap-2 px-1 min-w-0">
            <span
              className="material-symbols-outlined text-neon-violet text-headline-md shrink-0"
              aria-hidden="true"
            >
              confirmation_number
            </span>
            <span className="font-headline text-title-md text-on-surface truncate">
              CONCERTLY
            </span>
            <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm shrink-0">
              Admin
            </span>
          </Link>

          <nav aria-label="Navigasi Admin" className="flex flex-col gap-1.5">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isActive(item)
                    ? "flex items-center gap-3 px-3.5 py-2.5 rounded-md bg-primary text-on-primary"
                    : "flex items-center gap-3 px-3.5 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors duration-150"
                }
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="text-label-lg">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-outline-variant pt-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-label-lg text-on-surface truncate">{adminName}</p>
            <p className="text-label-sm text-on-surface-variant">
              Lead Promoter
            </p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              aria-label="Keluar dari panel admin"
              className="p-2 rounded-md bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-neon-violet"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                logout
              </span>
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full flex flex-col gap-8">
        {children}
      </main>
    </div>
  );
}
