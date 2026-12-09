import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 min-h-[70vh] max-w-3xl w-full mx-auto px-4 md:px-8 py-16 flex flex-col items-center justify-center text-center gap-4">
      <span
        className="material-symbols-outlined text-neon-violet text-display-lg"
        aria-hidden="true"
      >
        search_off
      </span>
      <p className="font-mono text-mono-md text-neon-magenta">404</p>
      <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
        Halaman tidak ditemukan
      </h1>
      <p className="text-body-md text-on-surface-variant max-w-prose">
        Konser atau halaman yang kamu cari mungkin sudah berubah, terjual habis,
        atau tidak tersedia lagi.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/konser"
          className="px-5 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-container text-label-lg"
        >
          Jelajah Konser
        </Link>
        <Link
          href="/"
          className="px-5 py-3 rounded-md bg-surface-container-low border border-outline-variant text-on-surface hover:border-neon-violet text-label-lg"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
