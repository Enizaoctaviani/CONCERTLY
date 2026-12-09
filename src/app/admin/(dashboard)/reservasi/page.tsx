import Link from "next/link";

import { ReservationStatusControl } from "@/components/reservation-status-control";
import {
  formatDateId,
  formatDateTimeId,
  formatRupiah,
  reservationStatusMeta,
} from "@/lib/format";
import { getReservations } from "@/lib/queries";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string; status?: string };

const CHIPS = [
  { key: "all", label: "Semua" },
  { key: "paid", label: "Lunas" },
  { key: "pending", label: "Menunggu Bayar" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Dibatalkan" },
];

function chipHref(q: string | undefined, status: string): string {
  const search = new URLSearchParams();
  if (q) search.set("q", q);
  if (status !== "all") search.set("status", status);
  const query = search.toString();
  return query ? `/admin/reservasi?${query}` : "/admin/reservasi";
}

export default async function AdminReservationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = params.q?.trim().toLowerCase();
  const statusFilter = params.status ?? "all";

  const all = await getReservations();

  const filtered = all.filter((reservation) => {
    if (statusFilter !== "all" && reservation.status !== statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      reservation.bookingCode.toLowerCase().includes(q) ||
      reservation.customerName.toLowerCase().includes(q) ||
      reservation.email.toLowerCase().includes(q)
    );
  });

  const counts = {
    all: all.length,
    paid: all.filter((item) => item.status === "paid").length,
    pending: all.filter((item) => item.status === "pending").length,
    completed: all.filter((item) => item.status === "completed").length,
    cancelled: all.filter((item) => item.status === "cancelled").length,
  };

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Kelola Reservasi
          </h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Verifikasi pembayaran, periksa kode booking, dan kelola status
            reservasi pengunjung.
          </p>
        </div>
        <a
          href="/admin/reservasi/export"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-on-surface hover:border-neon-violet self-start sm:self-auto"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            download
          </span>
          <span className="text-label-lg">Unduh Laporan</span>
        </a>
      </header>

      <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <form
          method="get"
          action="/admin/reservasi"
          className="relative flex-1 max-w-md"
        >
          {statusFilter !== "all" ? (
            <input type="hidden" name="status" value={statusFilter} />
          ) : null}
          <span
            className="material-symbols-outlined absolute left-3.5 top-2.5 text-on-surface-variant text-title-md pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Cari kode booking atau nama pemesan..."
            className="w-full pl-11 pr-4 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
          />
        </form>
        <div className="flex flex-wrap items-center gap-2">
          {CHIPS.map((chip) => (
            <Link
              key={chip.key}
              href={chipHref(params.q, chip.key)}
              className={
                statusFilter === chip.key
                  ? "px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-label-sm"
                  : "px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant text-label-sm hover:border-neon-violet"
              }
            >
              {chip.label}
              {chip.key !== "all"
                ? ` (${counts[chip.key as keyof typeof counts]})`
                : ` (${counts.all})`}
            </Link>
          ))}
        </div>
      </div>

      <section className="bg-surface-container-low border border-outline-variant rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Kode Booking
                </th>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Pemesan
                </th>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Konser &amp; Tiket
                </th>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Total
                </th>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Status
                </th>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center">
                    <p className="text-body-md text-on-surface-variant">
                      Tidak ada reservasi yang cocok dengan filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((reservation) => {
                  const status = reservationStatusMeta(reservation.status);
                  return (
                    <tr key={reservation.id} className="hover:bg-surface-container">
                      <td className="px-5 py-4">
                        <Link
                          href={`/konfirmasi/${reservation.bookingCode}`}
                          className="font-mono text-mono-md text-neon-violet hover:underline whitespace-nowrap"
                        >
                          {reservation.bookingCode}
                        </Link>
                        <p className="text-label-sm text-on-surface-variant mt-0.5">
                          {formatDateTimeId(reservation.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-body-md text-on-surface font-medium">
                          {reservation.customerName}
                        </p>
                        <p className="text-label-sm text-on-surface-variant">
                          {reservation.email}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-body-md text-on-surface">
                          {reservation.concertTitle}
                        </p>
                        <p className="text-label-sm text-on-surface-variant">
                          {reservation.itemsSummary}
                        </p>
                        <p className="text-label-sm text-on-surface-variant">
                          {formatDateId(reservation.concertDate)}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-body-md text-on-surface tabular-nums">
                        {formatRupiah(reservation.total)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-label-sm ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          <ReservationStatusControl
                            id={reservation.id}
                            status={reservation.status}
                          />
                          <Link
                            href={`/konfirmasi/${reservation.bookingCode}`}
                            className="px-3 py-1.5 rounded-md bg-surface-container-high border border-outline-variant text-label-sm text-on-surface hover:border-neon-violet"
                          >
                            Detail
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
