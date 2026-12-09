import Link from "next/link";
import { notFound } from "next/navigation";

import { markReservationAsPaid } from "@/app/actions/reservation";
import { CheckoutHeader } from "@/components/checkout-header";
import { PAYMENT_METHODS } from "@/lib/constants";
import {
  formatDateId,
  formatRupiah,
  reservationStatusMeta,
} from "@/lib/format";
import { getReservationByCode } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ code: string }> };

export default async function ConfirmationPage({ params }: PageProps) {
  const { code } = await params;
  const data = await getReservationByCode(decodeURIComponent(code));
  if (!data) notFound();

  const { reservation, concert, items } = data;
  const status = reservationStatusMeta(reservation.status);
  const paymentLabel =
    PAYMENT_METHODS[reservation.paymentMethod as keyof typeof PAYMENT_METHODS] ??
    reservation.paymentMethod;
  const itemsLabel = items
    .map((item) => `${item.quantity}x ${item.categoryName}`)
    .join(", ");

  return (
    <>
      <CheckoutHeader
        backHref="/"
        backLabel="Beranda"
        icon="home"
        stepLabel="Reservasi Berhasil"
      />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-8 py-10 flex flex-col gap-8">
        <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
            <span
              className="material-symbols-outlined text-headline-lg"
              aria-hidden="true"
            >
              verified
            </span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Reservasi Tiket Dikonfirmasi!
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-prose">
            E-tiket dan instruksi masuk arena telah dikirimkan ke{" "}
            <span className="text-on-surface font-semibold">
              {reservation.email}
            </span>
            . Simpan kode booking berikut untuk penukaran gelang konser.
          </p>

          <div className="w-full max-w-md bg-surface-container border-2 border-neon-violet rounded-lg p-5 flex flex-col items-center gap-2 mt-2">
            <span className="text-label-sm text-on-surface-variant uppercase tracking-wider">
              Kode Booking Resmi
            </span>
            <span className="font-mono text-headline-lg text-neon-violet tracking-widest">
              {reservation.bookingCode}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-label-sm ${status.className}`}
            >
              Status: {status.label}
            </span>
          </div>

          {reservation.status === "pending" ? (
            <form action={markReservationAsPaid}>
              <input type="hidden" name="code" value={reservation.bookingCode} />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-secondary-container text-label-lg"
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  payments
                </span>
                Simulasikan Pembayaran
              </button>
            </form>
          ) : null}
        </section>

        <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-4">
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={concert.imageUrl}
                alt={concert.title}
                className="w-20 h-16 rounded-md object-cover shrink-0"
              />
              <div>
                <h2 className="font-headline text-title-md md:text-title-lg text-on-surface">
                  {concert.title}
                </h2>
                <p className="text-body-md text-on-surface-variant">
                  {formatDateId(concert.date)} &bull; {concert.time} WIB &bull;{" "}
                  {concert.venue}
                </p>
              </div>
            </div>
            <div className="w-20 h-20 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center self-start sm:self-center">
              <span
                className="material-symbols-outlined text-display-lg text-on-surface"
                aria-hidden="true"
              >
                qr_code_2
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-md">
            <div>
              <span className="text-label-sm text-on-surface-variant block">
                Nama Pemesan
              </span>
              <span className="text-on-surface font-medium">
                {reservation.customerName}
              </span>
            </div>
            <div>
              <span className="text-label-sm text-on-surface-variant block">
                Kategori &amp; Jumlah
              </span>
              <span className="text-on-surface font-medium">{itemsLabel}</span>
            </div>
            <div>
              <span className="text-label-sm text-on-surface-variant block">
                Metode Pembayaran
              </span>
              <span className="text-on-surface font-medium">{paymentLabel}</span>
            </div>
            <div>
              <span className="text-label-sm text-on-surface-variant block">
                Total Dibayar
              </span>
              <span className="font-mono text-on-surface font-semibold tabular-nums">
                {formatRupiah(reservation.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline-variant">
            <Link
              href="/riwayat"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-container text-label-lg"
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                receipt_long
              </span>
              <span>Lihat Riwayat Pesanan</span>
            </Link>
            <Link
              href="/konser"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-surface-container border border-outline-variant text-on-surface hover:border-neon-violet text-label-lg"
            >
              <span>Jelajah Konser Lain</span>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
