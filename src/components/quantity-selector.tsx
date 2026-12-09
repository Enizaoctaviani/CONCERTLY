"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { MAX_TICKETS_PER_ORDER, SERVICE_FEE } from "@/lib/constants";
import { formatDateId, formatRupiah, stockOf } from "@/lib/format";
import type { TicketCategoryRow } from "@/lib/queries";

type Props = {
  slug: string;
  title: string;
  date: string;
  venue: string;
  imageUrl: string;
  categories: TicketCategoryRow[];
  initialCategoryId?: number;
};

export function QuantitySelector({
  slug,
  title,
  date,
  venue,
  imageUrl,
  categories,
  initialCategoryId,
}: Props) {
  const router = useRouter();

  const [quantities, setQuantities] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    for (const category of categories) initial[category.id] = 0;
    if (initialCategoryId) {
      const target = categories.find(
        (category) => category.id === initialCategoryId,
      );
      if (target && stockOf(target) > 0) initial[target.id] = 1;
    }
    return initial;
  });

  const totalTickets = useMemo(
    () => Object.values(quantities).reduce((sum, value) => sum + value, 0),
    [quantities],
  );

  const subtotal = useMemo(
    () =>
      categories.reduce(
        (sum, category) => sum + category.price * (quantities[category.id] ?? 0),
        0,
      ),
    [categories, quantities],
  );

  const serviceFee = totalTickets > 0 ? SERVICE_FEE : 0;
  const total = subtotal + serviceFee;

  function change(category: TicketCategoryRow, delta: number) {
    setQuantities((current) => {
      const currentValue = current[category.id] ?? 0;
      const stock = stockOf(category);
      const tentative = currentValue + delta;
      if (tentative < 0) return current;
      if (tentative > stock) return current;
      const currentTotal = Object.values(current).reduce((a, b) => a + b, 0);
      if (delta > 0 && currentTotal >= MAX_TICKETS_PER_ORDER) return current;
      return { ...current, [category.id]: tentative };
    });
  }

  function handleContinue() {
    const items = Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => `${id}:${quantity}`)
      .join(",");
    if (!items) return;
    router.push(`/pesan/${slug}/data?items=${encodeURIComponent(items)}`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section className="lg:col-span-7 flex flex-col gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Pilih Jumlah Tiket
          </h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Maksimal {MAX_TICKETS_PER_ORDER} tiket per transaksi untuk menjaga
            pemerataan akses penggemar.
          </p>
        </div>

        {categories.map((category) => {
          const quantity = quantities[category.id] ?? 0;
          const stock = stockOf(category);
          const selected = quantity > 0;
          const canAdd =
            stock > 0 &&
            quantity < stock &&
            totalTickets < MAX_TICKETS_PER_ORDER;

          return (
            <div
              key={category.id}
              className={
                selected
                  ? "bg-surface-container border-2 border-neon-violet rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  : "bg-surface-container-low border border-outline-variant rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              }
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-headline text-title-lg text-on-surface">
                    {category.name}
                  </h2>
                  {selected ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                      Dipilih
                    </span>
                  ) : null}
                  {stock <= 0 ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container text-label-sm">
                      Habis
                    </span>
                  ) : null}
                </div>
                <p className="text-body-md text-on-surface-variant">
                  {category.description}
                </p>
                <span className="font-mono text-title-md text-on-primary-container tabular-nums pt-1">
                  {formatRupiah(category.price)} / tiket
                </span>
                <span className="text-label-sm text-on-surface-variant">
                  Sisa {stock} tiket
                </span>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-center">
                <button
                  type="button"
                  aria-label={`Kurangi jumlah ${category.name}`}
                  disabled={quantity <= 0}
                  onClick={() => change(category, -1)}
                  className={
                    quantity <= 0
                      ? "w-10 h-10 rounded-md bg-surface-container border border-outline-variant text-on-surface-variant opacity-50 flex items-center justify-center cursor-not-allowed"
                      : "w-10 h-10 rounded-md bg-surface-container-high border border-outline-variant text-on-surface hover:border-neon-violet flex items-center justify-center"
                  }
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    remove
                  </span>
                </button>
                <span className="w-10 text-center font-headline text-title-lg text-on-surface tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Tambah jumlah ${category.name}`}
                  disabled={!canAdd}
                  onClick={() => change(category, 1)}
                  className={
                    canAdd
                      ? "w-10 h-10 rounded-md bg-primary text-on-primary hover:bg-primary-container flex items-center justify-center"
                      : "w-10 h-10 rounded-md bg-surface-container-high border border-outline-variant text-on-surface-variant opacity-50 flex items-center justify-center cursor-not-allowed"
                  }
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    add
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
        <div className="flex items-center gap-4 border-b border-outline-variant pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={title}
            className="w-20 h-16 rounded-md object-cover shrink-0"
          />
          <div>
            <h2 className="font-headline text-title-md text-on-surface">{title}</h2>
            <p className="text-label-sm text-on-surface-variant">
              {formatDateId(date)} &bull; {venue}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-body-md">
          {totalTickets === 0 ? (
            <p className="text-on-surface-variant">
              Belum ada tiket dipilih. Gunakan tombol tambah pada kategori.
            </p>
          ) : (
            categories
              .filter((category) => (quantities[category.id] ?? 0) > 0)
              .map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-on-surface-variant">
                    {quantities[category.id]}x {category.name}
                  </span>
                  <span className="text-on-surface tabular-nums">
                    {formatRupiah(
                      category.price * (quantities[category.id] ?? 0),
                    )}
                  </span>
                </div>
              ))
          )}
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
            <span className="font-headline text-headline-md text-neon-violet tabular-nums">
              {formatRupiah(total)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleContinue}
          disabled={totalTickets === 0}
          className={
            totalTickets === 0
              ? "w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-surface-container-highest text-on-surface-variant cursor-not-allowed"
              : "w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150"
          }
        >
          <span className="text-label-lg">Lanjut ke Data Pemesan</span>
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </button>
      </aside>
    </div>
  );
}
