import Link from "next/link";

import { ConcertCard } from "@/components/concert-card";
import { getConcerts, getFilterOptions } from "@/lib/queries";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  city?: string;
  genre?: string;
  sort?: string;
};

function genreHref(params: SearchParams, genre: string): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.city) search.set("city", params.city);
  if (params.sort) search.set("sort", params.sort);
  if (genre) search.set("genre", genre);
  const query = search.toString();
  return query ? `/konser?${query}` : "/konser";
}

export default async function ConcertListPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const [concerts, options] = await Promise.all([
    getConcerts({
      q: params.q?.trim() || undefined,
      city: params.city || undefined,
      genre: params.genre || undefined,
      sort: params.sort || undefined,
    }),
    getFilterOptions(),
  ]);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-10 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Daftar Konser &amp; Festival
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Temukan pertunjukan musik berdasarkan artis, kota penyelenggaraan, atau
          genre favoritmu.
        </p>
      </div>

      <section
        aria-label="Pencarian dan filter konser"
        className="bg-surface-container-low border border-outline-variant rounded-lg p-5 flex flex-col gap-4"
      >
        <form
          method="get"
          action="/konser"
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-5">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface-variant">
                Cari Konser atau Artis
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-title-md pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  name="q"
                  defaultValue={params.q ?? ""}
                  placeholder="Nama tur, musisi, atau venue..."
                  className="w-full pl-11 pr-4 py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
                />
              </div>
            </label>
          </div>

          <div className="md:col-span-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface-variant">Kota</span>
              <select
                name="city"
                defaultValue={params.city ?? ""}
                className="w-full px-3.5 py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
              >
                <option value="">Semua Kota</option>
                {options.cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="md:col-span-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-label-sm text-on-surface-variant">
                Urutkan
              </span>
              <select
                name="sort"
                defaultValue={params.sort ?? "date"}
                className="w-full px-3.5 py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
              >
                <option value="date">Terdekat</option>
                <option value="price">Harga Terendah</option>
                <option value="popular">Paling Populer</option>
              </select>
            </label>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150"
            >
              <span className="text-label-lg">Terapkan</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Link
            href={genreHref(params, "")}
            className={
              !params.genre
                ? "px-4 py-1.5 rounded-full bg-primary text-on-primary text-label-sm"
                : "px-4 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-neon-violet text-label-sm"
            }
          >
            Semua Genre
          </Link>
          {options.genres.map((genre) => (
            <Link
              key={genre}
              href={genreHref(params, genre)}
              className={
                params.genre === genre
                  ? "px-4 py-1.5 rounded-full bg-primary text-on-primary text-label-sm"
                  : "px-4 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-neon-violet text-label-sm"
              }
            >
              {genre}
            </Link>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between">
        <p className="text-body-md text-on-surface-variant">
          Menampilkan{" "}
          <span className="text-on-surface font-semibold tabular-nums">
            {concerts.length}
          </span>{" "}
          konser tersedia
        </p>
      </div>

      {concerts.length === 0 ? (
        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-10 text-center flex flex-col items-center gap-3">
          <span
            className="material-symbols-outlined text-neon-violet text-display-lg"
            aria-hidden="true"
          >
            search_off
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            Konser tidak ditemukan
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-prose">
            Coba ubah kata kunci, kota, atau genre yang dipilih.
          </p>
          <Link
            href="/konser"
            className="mt-1 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-container text-label-lg"
          >
            Reset Filter
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {concerts.map((concert) => (
            <ConcertCard key={concert.id} concert={concert} />
          ))}
        </section>
      )}
    </main>
  );
}
