import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import {
  concertBadge,
  formatDateId,
  formatRupiah,
  stockBadge,
} from "@/lib/format";
import { getConcertBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const concert = await getConcertBySlug(slug);
  if (!concert) return { title: "Konser tidak ditemukan" };
  return {
    title: concert.title,
    description: concert.description,
  };
}

export default async function ConcertDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const concert = await getConcertBySlug(slug);
  if (!concert) notFound();

  const badge = concertBadge(concert.quota, concert.sold);
  const hasStock = concert.categories.some(
    (category) => category.quota - category.sold > 0,
  );

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 flex flex-col gap-8">
      <div>
        <Link
          href="/konser"
          className="inline-flex items-center gap-2 text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-150"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Kembali ke Daftar Konser</span>
        </Link>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded-xl overflow-hidden border border-outline-variant">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={concert.imageUrl}
              alt={concert.title}
              className="w-full h-64 md:h-96 object-cover"
            />
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-label-sm">
                {concert.genre}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-label-sm ${badge.className}`}
              >
                {concert.remaining > 0 ? "Tiket Tersedia" : "Tiket Habis"}
              </span>
            </div>

            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {concert.title} — {concert.city}
            </h1>
            <p className="text-body-lg text-on-surface-variant max-w-prose">
              {concert.description}
            </p>
            <p className="text-body-md text-on-surface-variant">
              <span className="text-on-surface font-medium">{concert.artist}</span>{" "}
              &bull; {concert.genre}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4 flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-neon-violet"
                  aria-hidden="true"
                >
                  calendar_today
                </span>
                <div>
                  <span className="text-label-sm text-on-surface-variant block">
                    Tanggal
                  </span>
                  <span className="text-label-lg text-on-surface tabular-nums">
                    {formatDateId(concert.date)}
                  </span>
                </div>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4 flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-neon-violet"
                  aria-hidden="true"
                >
                  schedule
                </span>
                <div>
                  <span className="text-label-sm text-on-surface-variant block">
                    Pintu Dibuka
                  </span>
                  <span className="text-label-lg text-on-surface tabular-nums">
                    {concert.doorsOpen} WIB
                  </span>
                </div>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4 flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-neon-magenta"
                  aria-hidden="true"
                >
                  location_on
                </span>
                <div>
                  <span className="text-label-sm text-on-surface-variant block">
                    Lokasi
                  </span>
                  <span className="text-label-lg text-on-surface">
                    {concert.venue}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-outline-variant pb-4">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Kategori Tiket
              </h2>
              <p className="text-body-md text-on-surface-variant">
                Pilih kategori untuk melanjutkan pemesanan.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {concert.categories.map((category) => {
              const stock = stockBadge(category);
              const available = stock.available;
              return (
                <div
                  key={category.id}
                  className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col gap-2 hover:border-neon-violet hover:bg-surface-container-high transition-colors duration-150"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-title-md text-on-surface">
                      {category.name}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-label-sm tabular-nums ${stock.className}`}
                    >
                      {stock.label}
                    </span>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    {category.description}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-title-md text-on-primary-container tabular-nums">
                      {formatRupiah(category.price)}
                    </span>
                    {available ? (
                      <Link
                        href={`/pesan/${concert.slug}?category=${category.id}`}
                        className="text-label-lg text-neon-violet hover:underline"
                      >
                        Pilih &rarr;
                      </Link>
                    ) : (
                      <span className="text-label-lg text-on-surface-variant">
                        Habis
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hasStock ? (
            <Link
              href={`/pesan/${concert.slug}`}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150"
            >
              <span className="text-label-lg">
                Lanjut Pilih Jumlah Tiket
              </span>
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-surface-container-highest text-on-surface-variant cursor-not-allowed"
            >
              <span className="text-label-lg">Tiket Sudah Habis</span>
            </button>
          )}
        </aside>
      </section>
    </main>
  );
}
