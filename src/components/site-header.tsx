"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", match: (path: string) => path === "/" },
  {
    href: "/konser",
    label: "Jelajah Konser",
    match: (path: string) => path.startsWith("/konser") || path.startsWith("/pesan"),
  },
  {
    href: "/riwayat",
    label: "Riwayat Pesanan",
    match: (path: string) => path.startsWith("/riwayat"),
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-on-surface">
          <span
            className="material-symbols-outlined text-neon-violet text-headline-md"
            aria-hidden="true"
          >
            confirmation_number
          </span>
          <span className="font-headline text-title-lg tracking-wide">
            CONCERTLY
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "text-label-lg text-on-surface border-b-2 border-neon-violet py-5"
                    : "text-label-lg text-on-surface-variant hover:text-on-surface py-5 transition-colors duration-150"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/login"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-md bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-neon-violet transition-colors duration-150"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              admin_panel_settings
            </span>
            <span className="text-label-lg">Portal Admin</span>
          </Link>
          <button
            type="button"
            aria-label="Buka menu navigasi"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container-low border border-outline-variant text-on-surface"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {open ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-outline-variant bg-surface-container-low px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={
                  active
                    ? "px-3 py-2.5 rounded-md bg-primary text-on-primary text-label-lg"
                    : "px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface text-label-lg"
                }
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin/login"
            onClick={() => setOpen(false)}
            className="px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface text-label-lg inline-flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              admin_panel_settings
            </span>
            Portal Admin
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
