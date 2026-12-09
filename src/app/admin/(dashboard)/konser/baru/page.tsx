import { ConcertForm } from "@/components/concert-form";

export const dynamic = "force-dynamic";

export default function NewConcertPage() {
  return (
    <>
      <header>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Tambah Konser Baru
        </h1>
        <p className="text-body-md text-on-surface-variant mt-1">
          Lengkapi informasi konser dan kategori tiket. Konser langsung tampil di
          situs publik setelah disimpan.
        </p>
      </header>
      <ConcertForm mode="create" />
    </>
  );
}
