import Link from "next/link";

import { concertBadge, formatDateId, formatRupiah } from "@/lib/format";
import type { ConcertWithStats } from "@/lib/queries";

export function ConcertCard({ concert }: { concert: ConcertWithStats }) {
  const badge = concertBadge(concert.quota, concert.sold);
  const soldOut = concert.remaining <= 0;

  return (
    <article className="h-full bg-surface-container-low border border-outline-variant rounded-lg overflow-hidden flex flex-col justify-between hover:bg-surface-container hover:border-neon-violet transition-colors duration-150">
      <div>
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={concert.imageUrl}
            alt={concert.title}
            className="w-full h-48 object-cover"
            loading="lazy"
          />
          <span
            className={`absolute top-3 right-3 px-3 py-1 rounded-full text-label-sm ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>
        <div className="p-5 flex flex-col gap-2">
          <span className="text-label-sm text-neon-magenta">
            {formatDateId(concert.date)} &bull; {concert.venue}
          </span>
          <h3 className="font-headline text-title-lg text-on-surface">
            {concert.title}
          </h3>
          <p className="text-body-md text-on-surface-variant">
            {concert.artist} &bull; {concert.genre}
          </p>
        </div>
      </div>
      <footer className="px-5 py-4 bg-surface-container border-t border-outline-variant flex items-center justify-between gap-4">
        <div>
          <span className="text-label-sm text-on-surface-variant block">
            Mulai dari
          </span>
          <span className="text-title-md text-on-surface tabular-nums">
            {formatRupiah(concert.minPrice)}
          </span>
        </div>
        {soldOut ? (
          <button
            type="button"
            disabled
            className="px-4 py-2.5 rounded-md bg-surface-container-highest text-on-surface-variant cursor-not-allowed text-label-lg"
          >
            Habis
          </button>
        ) : (
          <Link
            href={`/konser/${concert.slug}`}
            className="px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150 text-label-lg"
          >
            Pesan Tiket
          </Link>
        )}
      </footer>
    </article>
  );
}
