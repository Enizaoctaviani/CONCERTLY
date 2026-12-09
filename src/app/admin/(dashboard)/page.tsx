import Link from "next/link";

import {
  formatRupiah,
  reservationStatusMeta,
} from "@/lib/format";
import { getDashboardStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const kpis = [
    {
      label: "Total Pendapatan",
      value: formatRupiah(stats.revenue),
      hint: "Dari reservasi lunas & selesai",
      icon: "payments",
      iconClass: "text-neon-violet",
      hintClass: "text-success",
    },
    {
      label: "Tiket Terjual",
      value: new Intl.NumberFormat("id-ID").format(stats.ticketsSold),
      hint: `Dari ${new Intl.NumberFormat("id-ID").format(stats.totalCapacity)} kapasitas aktif`,
      icon: "confirmation_number",
      iconClass: "text-neon-magenta",
      hintClass: "text-on-surface-variant",
    },
    {
      label: "Konser Aktif",
      value: String(stats.activeConcerts),
      hint: "Tampil di situs publik",
      icon: "stadium",
      iconClass: "text-neon-violet",
      hintClass: "text-on-surface-variant",
    },
    {
      label: "Menunggu Verifikasi",
      value: String(stats.pendingReservations),
      hint: "Perlu pengecekan pembayaran",
      icon: "pending_actions",
      iconClass: "text-warning",
      hintClass: "text-warning",
    },
  ];

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Ringkasan Operasional
          </h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Pantau penjualan tiket, okupansi konser aktif, dan reservasi masuk.
          </p>
        </div>
        <Link
          href="/admin/konser/baru"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-container self-start sm:self-auto"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            add
          </span>
          <span className="text-label-lg">Tambah Konser</span>
        </Link>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map((kpi) => (
          <article
            key={kpi.label}
            className="bg-surface-container-low border border-outline-variant rounded-lg p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-label-sm text-on-surface-variant">
                {kpi.label}
              </span>
              <span
                className={`material-symbols-outlined ${kpi.iconClass}`}
                aria-hidden="true"
              >
                {kpi.icon}
              </span>
            </div>
            <p className="font-headline text-headline-md text-on-surface tabular-nums">
              {kpi.value}
            </p>
            <span className={`text-label-sm ${kpi.hintClass}`}>{kpi.hint}</span>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">
              Okupansi Konser Teratas
            </h2>
            <Link
              href="/admin/konser"
              className="text-label-sm text-neon-violet hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            {stats.topConcerts.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                Belum ada konser aktif.
              </p>
            ) : (
              stats.topConcerts.map((concert, index) => {
                const percent =
                  concert.quota > 0
                    ? Math.min(
                        100,
                        Math.round((concert.sold / concert.quota) * 100),
                      )
                    : 0;
                return (
                  <div key={concert.title} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-body-md gap-3">
                      <span className="text-on-surface font-medium truncate">
                        {concert.title}
                      </span>
                      <span className="text-on-surface-variant tabular-nums shrink-0">
                        {percent}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                      <div
                        className={
                          index % 2 === 0
                            ? "h-full bg-primary rounded-full"
                            : "h-full bg-secondary rounded-full"
                        }
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="xl:col-span-7 bg-surface-container-low border border-outline-variant rounded-xl overflow-hidden">
          <div className="p-6 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">
              Reservasi Terbaru
            </h2>
            <Link
              href="/admin/reservasi"
              className="text-label-sm text-neon-violet hover:underline"
            >
              Kelola Semua
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead className="bg-surface-container border-b border-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-3 text-label-sm text-on-surface-variant uppercase"
                  >
                    Kode
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-label-sm text-on-surface-variant uppercase"
                  >
                    Pemesan
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-label-sm text-on-surface-variant uppercase"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-label-sm text-on-surface-variant uppercase text-right"
                  >
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {stats.recentReservations.map((reservation) => {
                  const status = reservationStatusMeta(reservation.status);
                  return (
                    <tr key={reservation.id} className="hover:bg-surface-container">
                      <td className="px-5 py-3.5 font-mono text-mono-md text-neon-violet whitespace-nowrap">
                        {reservation.bookingCode}
                      </td>
                      <td className="px-5 py-3.5 text-body-md text-on-surface">
                        {reservation.customerName}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-label-sm ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-body-md text-on-surface tabular-nums">
                        {formatRupiah(reservation.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
