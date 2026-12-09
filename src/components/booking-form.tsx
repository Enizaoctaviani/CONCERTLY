"use client";

import { useActionState, useState } from "react";

import { createBooking, type BookingState } from "@/app/actions/booking";
import { formatRupiah } from "@/lib/format";

export type BookingItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
};

type Props = {
  slug: string;
  concertTitle: string;
  dateLabel: string;
  venue: string;
  imageUrl: string;
  items: BookingItem[];
  itemsParam: string;
  serviceFee: number;
  total: number;
};

const initialState: BookingState = {};

export function BookingForm({
  slug,
  concertTitle,
  dateLabel,
  venue,
  imageUrl,
  items,
  itemsParam,
  serviceFee,
  total,
}: Props) {
  const [state, formAction, pending] = useActionState(
    createBooking,
    initialState,
  );
  const [payment, setPayment] = useState<"va" | "qris">("va");

  return (
    <form
      action={formAction}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="items" value={itemsParam} />

      <section className="lg:col-span-7 bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-6">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Data Pemesan
          </h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Pastikan nama dan email sesuai identitas resmi untuk penerbitan
            e-tiket.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="text-label-lg text-on-surface">Nama Lengkap</span>
            <input
              type="text"
              name="name"
              required
              minLength={3}
              maxLength={100}
              placeholder="Contoh: Nadya Pratama"
              className="w-full px-4 py-3 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-label-lg text-on-surface">Email</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="nama@email.id"
                  className="w-full pl-11 pr-4 py-3 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-label-lg text-on-surface">
                Nomor WhatsApp
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  call
                </span>
                <input
                  type="tel"
                  name="phone"
                  required
                  minLength={9}
                  maxLength={20}
                  placeholder="+62 812..."
                  className="w-full pl-11 pr-4 py-3 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
                />
              </div>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <label className="flex flex-col gap-2">
              <span className="text-label-lg text-on-surface">
                Nomor Identitas (NIK / Paspor)
              </span>
              <input
                type="text"
                name="identityNumber"
                required
                minLength={8}
                maxLength={32}
                placeholder="16 digit NIK atau nomor paspor"
                className="w-full px-4 py-3 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant font-mono text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
              />
            </label>
            <span className="text-label-sm text-on-surface-variant">
              Diperlukan untuk validasi penukaran gelang masuk konser.
            </span>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <span className="text-label-lg text-on-surface">
              Metode Pembayaran
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={
                  payment === "va"
                    ? "bg-surface-container border-2 border-neon-violet rounded-lg p-3.5 flex items-center gap-3 cursor-pointer"
                    : "bg-surface-container border border-outline-variant rounded-lg p-3.5 flex items-center gap-3 cursor-pointer hover:border-neon-violet"
                }
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="va"
                  checked={payment === "va"}
                  onChange={() => setPayment("va")}
                  className="accent-primary focus:ring-neon-violet bg-surface-container-low border-outline-variant"
                />
                <div>
                  <span className="text-label-lg text-on-surface block">
                    Virtual Account
                  </span>
                  <span className="text-label-sm text-on-surface-variant">
                    BCA, Mandiri, BNI, BRI
                  </span>
                </div>
              </label>
              <label
                className={
                  payment === "qris"
                    ? "bg-surface-container border-2 border-neon-violet rounded-lg p-3.5 flex items-center gap-3 cursor-pointer"
                    : "bg-surface-container border border-outline-variant rounded-lg p-3.5 flex items-center gap-3 cursor-pointer hover:border-neon-violet"
                }
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="qris"
                  checked={payment === "qris"}
                  onChange={() => setPayment("qris")}
                  className="accent-primary focus:ring-neon-violet bg-surface-container-low border-outline-variant"
                />
                <div>
                  <span className="text-label-lg text-on-surface block">
                    QRIS / E-Wallet
                  </span>
                  <span className="text-label-sm text-on-surface-variant">
                    GoPay, OVO, Dana
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>
      </section>

      <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
        <div className="flex items-center gap-4 border-b border-outline-variant pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={concertTitle}
            className="w-20 h-16 rounded-md object-cover shrink-0"
          />
          <div>
            <h2 className="font-headline text-title-md text-on-surface">
              {concertTitle}
            </h2>
            <p className="text-label-sm text-on-surface-variant">
              {dateLabel} &bull; {venue}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-body-md">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <span className="text-on-surface-variant">
                {item.quantity}x {item.name}
              </span>
              <span className="text-on-surface tabular-nums">
                {formatRupiah(item.price * item.quantity)}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between">
            <span className="text-on-surface-variant">Biaya Layanan Platform</span>
            <span className="text-on-surface tabular-nums">
              {formatRupiah(serviceFee)}
            </span>
          </div>
          <div className="border-t border-outline-variant pt-3 flex items-center justify-between">
            <span className="text-title-md text-on-surface">
              Total Pembayaran
            </span>
            <span className="font-headline text-headline-md text-on-primary-container tabular-nums">
              {formatRupiah(total)}
            </span>
          </div>
        </div>

        {state.error ? (
          <div
            role="alert"
            className="rounded-md border border-error-container bg-error-container/40 px-3.5 py-3 text-label-lg text-on-error-container"
          >
            {state.error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-secondary text-on-secondary hover:bg-secondary-container transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span className="text-label-lg">
            {pending ? "Memproses..." : "Terbitkan Kode Booking"}
          </span>
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            check_circle
          </span>
        </button>
        <p className="text-label-sm text-on-surface-variant">
          Pembayaran pada demo ini disimulasikan. Tidak ada transaksi kartu
          nyata.
        </p>
      </aside>
    </form>
  );
}
