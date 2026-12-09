import Link from "next/link";

import { DeleteConcertButton } from "@/components/delete-concert-button";
import { formatDateId } from "@/lib/format";
import { getConcerts } from "@/lib/queries";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string; status?: string; created?: string; updated?: string; deleted?: string; error?: string };

function chipHref(q: string | undefined, status: string): string {
  const search = new URLSearchParams();
  if (q) search.set("q", q);
  if (status !== "all") search.set("status", status);
  const query = search.toString();
  return query ? `/admin/konser?${query}` : "/admin/konser";
}

export default async function AdminConcertsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = params.q?.trim();
  const statusFilter = params.status ?? "all";

  const concerts = await getConcerts({ q: q || undefined, status: "all" });

  const counts = {
    all: concerts.length,
    active: concerts.filter(
      (concert) => concert.status === "active" && concert.remaining > 0,
    ).length,
    soldout: concerts.filter((concert) => concert.remaining <= 0).length,
    inactive: concerts.filter((concert) => concert.status !== "active").length,
  };

  const filtered = concerts.filter((concert) => {
    if (statusFilter === "active") {
      return concert.status === "active" && concert.remaining > 0;
    }
    if (statusFilter === "soldout") return concert.remaining <= 0;
    if (statusFilter === "inactive") return concert.status !== "active";
    return true;
  });

  const chips: { key: string; label: string }[] = [
    { key: "all", label: `Semua (${counts.all})` },
    { key: "active", label: `Aktif (${counts.active})` },
    { key: "soldout", label: `Habis (${counts.soldout})` },
    { key: "inactive", label: `Nonaktif (${counts.inactive})` },
  ];

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Kelola Konser
          </h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Tambah jadwal konser baru, atur kuota kategori tiket, dan perbarui
            status penjualan.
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
          <span className="text-label-lg">Tambah Konser Baru</span>
        </Link>
      </header>

      {params.created ? (
        <div className="rounded-md border border-success-container bg-success-container/30 px-4 py-3 text-label-lg text-on-success-container">
          Konser baru berhasil ditambahkan.
        </div>
      ) : null}
      {params.updated ? (
        <div className="rounded-md border border-success-container bg-success-container/30 px-4 py-3 text-label-lg text-on-success-container">
          Perubahan konser berhasil disimpan.
        </div>
      ) : null}
      {params.deleted ? (
        <div className="rounded-md border border-success-container bg-success-container/30 px-4 py-3 text-label-lg text-on-success-container">
          Konser berhasil dihapus.
        </div>
      ) : null}
      {params.error === "has-reservations" ? (
        <div className="rounded-md border border-error-container bg-error-container/30 px-4 py-3 text-label-lg text-on-error-container">
          Konser tidak dapat dihapus karena sudah memiliki reservasi. Ubah
          statusnya menjadi nonaktif sebagai gantinya.
        </div>
      ) : null}

      <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <form method="get" action="/admin/konser" className="relative flex-1 max-w-md">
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
            defaultValue={q ?? ""}
            placeholder="Cari nama konser atau venue..."
            className="w-full pl-11 pr-4 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none"
          />
        </form>
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Link
              key={chip.key}
              href={chipHref(q, chip.key)}
              className={
                statusFilter === chip.key
                  ? "px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-label-sm"
                  : "px-3.5 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant text-label-sm hover:border-neon-violet"
              }
            >
              {chip.label}
            </Link>
          ))}
        </div>
      </div>

      <section className="bg-surface-container-low border border-outline-variant rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead className="bg-surface-container border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Konser &amp; Artis
                </th>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Jadwal &amp; Lokasi
                </th>
                <th scope="col" className="px-5 py-3.5 text-label-sm text-on-surface-variant uppercase">
                  Terjual / Kuota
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
                  <td colSpan={5} className="px-5 py-10 text-center">
                    <p className="text-body-md text-on-surface-variant">
                      Tidak ada konser yang cocok dengan filter.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((concert) => {
                  const soldOut = concert.remaining <= 0;
                  const inactive = concert.status !== "active";
                  const badge = soldOut
                    ? { label: "Habis", className: "bg-error-container text-on-error-container" }
                    : inactive
                      ? { label: "Nonaktif", className: "bg-surface-container-highest text-on-surface-variant" }
                      : concert.quota > 0 && concert.sold / concert.quota >= 0.85
                        ? { label: "Hampir Habis", className: "bg-warning-container text-on-warning-container" }
                        : { label: "Aktif", className: "bg-success-container text-on-success-container" };

                  return (
                    <tr key={concert.id} className="hover:bg-surface-container">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={concert.imageUrl}
                            alt={concert.title}
                            className="w-12 h-9 rounded object-cover shrink-0"
                          />
                          <div>
                            <p className="text-title-md text-on-surface">
                              {concert.title}
                            </p>
                            <p className="text-label-sm text-on-surface-variant">
                              {concert.artist}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-body-md text-on-surface tabular-nums">
                          {formatDateId(concert.date)}
                        </p>
                        <p className="text-label-sm text-on-surface-variant">
                          {concert.venue}, {concert.city}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-body-md text-on-surface tabular-nums">
                        {new Intl.NumberFormat("id-ID").format(concert.sold)} /{" "}
                        {new Intl.NumberFormat("id-ID").format(concert.quota)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-label-sm ${badge.className}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/konser/${concert.id}/edit`}
                            aria-label="Edit konser"
                            title="Edit konser"
                            className="p-2 rounded-md bg-surface-container-high border border-outline-variant text-on-surface hover:border-neon-violet"
                          >
                            <span
                              className="material-symbols-outlined text-title-md"
                              aria-hidden="true"
                            >
                              edit
                            </span>
                          </Link>
                          <DeleteConcertButton id={concert.id} />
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
