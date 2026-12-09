import Link from "next/link";

import { ConcertCard } from "@/components/concert-card";
import { formatDateId } from "@/lib/format";
import { getConcerts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const concerts = await getConcerts();
  const featured = concerts.slice(0, 3);
  const headliner =
    concerts.find((concert) => concert.slug === "neon-horizon-world-tour") ??
    concerts[0];

  return (
    <main className="flex-1">
      <section className="relative overflow-hidden border-b border-outline-variant bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container">
              <span
                className="w-2 h-2 rounded-full bg-neon-magenta"
                aria-hidden="true"
              />
              <span className="text-label-sm">Penjualan Tiket Resmi 2026</span>
            </div>

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Amankan Kursi Terbaik untuk Konser Impianmu
            </h1>

            <p className="text-body-lg text-on-surface-variant max-w-prose text-pretty">
              Jelajahi jadwal tur dunia, festival musik terbesar, dan
              pertunjukan eksklusif di Indonesia. Pesan tiket resmi dengan kode
              booking instan dan bebas antre.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/konser"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150"
              >
                <span className="text-label-lg">Jelajahi Semua Konser</span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
              {headliner ? (
                <Link
                  href={`/konser/${headliner.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface hover:border-neon-violet hover:bg-surface-container transition-colors duration-150"
                >
                  <span className="text-label-lg">
                    Lihat {headliner.title.split(" ").slice(0, 2).join(" ")}
                  </span>
                </Link>
              ) : null}
            </div>
          </div>

          {headliner ? (
            <div className="lg:col-span-6">
              <div className="relative rounded-xl overflow-hidden border border-outline-variant bg-surface-container">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero_concert_stage.jpg"
                  alt="Panggung konser megah dengan sorotan lampu ungu neon dan magenta"
                  className="w-full h-64 sm:h-80 lg:h-96 object-cover"
                />
                <div className="p-5 bg-surface-container-low border-t border-outline-variant flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-label-sm text-neon-magenta block">
                      HEADLINER UTAMA
                    </span>
                    <p className="font-headline text-title-lg text-on-surface">
                      {headliner.title}
                    </p>
                    <p className="text-body-md text-on-surface-variant">
                      {formatDateId(headliner.date)} &bull; {headliner.venue},{" "}
                      {headliner.city}
                    </p>
                  </div>
                  <Link
                    href={`/konser/${headliner.slug}`}
                    className="px-4 py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-secondary-container transition-colors duration-150"
                  >
                    <span className="text-label-lg">Pesan Sekarang</span>
                  </Link>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Konser Populer Minggu Ini
            </h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              Pertunjukan dengan permintaan tiket tertinggi di berbagai kota.
            </p>
          </div>
          <Link
            href="/konser"
            className="inline-flex items-center gap-1.5 text-label-lg text-neon-violet hover:underline"
          >
            <span>Lihat Semua Konser</span>
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {featured.map((concert) => (
            <ConcertCard key={concert.id} concert={concert} />
          ))}
        </div>
      </section>

      <section className="border-t border-outline-variant bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-6 flex flex-col gap-2">
            <span
              className="material-symbols-outlined text-neon-violet text-headline-md"
              aria-hidden="true"
            >
              qr_code_2
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              E-Tiket Instan
            </h3>
            <p className="text-body-md text-on-surface-variant">
              Kode booking dan QR masuk langsung terbit ke email setelah
              konfirmasi.
            </p>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-6 flex flex-col gap-2">
            <span
              className="material-symbols-outlined text-neon-magenta text-headline-md"
              aria-hidden="true"
            >
              verified_user
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              100% Tiket Resmi
            </h3>
            <p className="text-body-md text-on-surface-variant">
              Terintegrasi langsung dengan promotor resmi untuk jaminan keaslian
              kursi.
            </p>
          </div>
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-6 flex flex-col gap-2">
            <span
              className="material-symbols-outlined text-neon-violet text-headline-md"
              aria-hidden="true"
            >
              bolt
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              Checkout Cepat
            </h3>
            <p className="text-body-md text-on-surface-variant">
              Pilih kategori, atur jumlah tiket, dan selesaikan data pemesan
              dalam 3 langkah.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
