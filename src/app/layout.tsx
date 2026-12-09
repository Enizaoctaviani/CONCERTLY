/* eslint-disable @next/next/no-page-custom-font, @next/next/google-font-display */
import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CONCERTLY — Platform Reservasi Tiket Konser Resmi",
    template: "%s — CONCERTLY",
  },
  description:
    "Jelajahi konser, pilih kategori tiket, dan pesan tiket resmi dengan kode booking instan di CONCERTLY.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="h-full" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=Red+Hat+Display:wght@700;800&family=Source+Code+Pro:wght@500;600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface text-on-surface font-body min-h-full flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
