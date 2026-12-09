export function SiteFooter() {
  return (
    <footer className="bg-surface-dim border-t border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span
            className="material-symbols-outlined text-neon-violet"
            aria-hidden="true"
          >
            confirmation_number
          </span>
          <span className="font-headline text-title-md text-on-surface">
            CONCERTLY
          </span>
          <span className="text-body-md text-on-surface-variant">
            &mdash; Platform Reservasi Tiket Konser Resmi
          </span>
        </div>
        <p className="text-label-sm text-on-surface-variant">
          &copy; 2026 CONCERTLY Indonesia. Seluruh hak cipta dilindungi.
        </p>
      </div>
    </footer>
  );
}
