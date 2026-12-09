import Link from "next/link";

import {
  formatDateId,
  formatRupiah,
  reservationStatusMeta,
} from "@/lib/format";
import { getReservations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const reservations = await getReservations({ q: q?.trim() || undefined });

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-8 py-10 flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Riwayat Pesanan
          </h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Pantau status reservasi dan akses kode booking e-tiket milikmu.
          </p>
        </div>
        <form method="get" action="/riwayat" className="relative w-full sm:w-72">
          <span
            className="material-symbols-outlined absolute left-3.5 top-2.5 text-on-surface-variant text-title-md pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Cari kode booking..."
            className="w-full pl-11 pr-4 py-2 rounded-md bg-surface-container-low border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
          />
        </form>
      </div>

      {reservations.length === 0 ? (
        <section className="bg-surface-container-low border border-outline-variant rounded-xl p-10 flex flex-col items-center text-center gap-3">
          <span
            className="material-symbols-outlined text-neon-violet text-display-lg"
            aria-hidden="true"
          >
            receipt_long
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            Belum ada reservasi
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-prose">
            {q
              ? "Tidak ada reservasi yang cocok dengan pencarianmu."
              : "Reservasi tiket yang kamu buat akan tampil di sini."}
          </p>
          <Link
            href="/konser"
            className="mt-1 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-container text-label-lg"
          >
            Jelajah Konser
          </Link>
        </section>
      ) : (
        <section className="flex flex-col gap-4">
          {reservations.map((reservation) => {
            const status = reservationStatusMeta(reservation.status);
            const isPending = reservation.status === "pending";
            const isPaid = reservation.status === "paid";
            return (
              <article
                key={reservation.id}
                className="bg-surface-container-low border border-outline-variant rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-neon-violet transition-colors duration-150"
              >
                <div className="flex items-start gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={reservation.concertImage}
                    alt={reservation.concertTitle}
                    className="w-20 h-20 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-mono-md text-neon-violet">
                        {reservation.bookingCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-label-sm ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <h2 className="font-headline text-title-md md:text-title-lg text-on-surface">
                      {reservation.concertTitle}
                    </h2>
                    <p className="text-body-md text-on-surface-variant">
                      {formatDateId(reservation.concertDate)} &bull;{" "}
                      {reservation.itemsSummary}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between md:flex-col md:items-end gap-3 border-t md:border-t-0 border-outline-variant pt-4 md:pt-0">
                  <span className="font-mono text-title-md text-on-surface tabular-nums">
                    {formatRupiah(reservation.total)}
                  </span>
                  <Link
                    href={`/konfirmasi/${reservation.bookingCode}`}
                    className={
                      isPending
                        ? "px-4 py-2 rounded-md bg-secondary text-on-secondary hover:bg-secondary-container text-label-lg"
                        : isPaid
                          ? "px-4 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-container text-label-lg"
                          : "px-4 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface hover:border-neon-violet text-label-lg"
                    }
                  >
                    {isPending
                      ? "Selesaikan Bayar"
                      : isPaid
                        ? "Lihat E-Tiket"
                        : "Detail Pesanan"}
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
