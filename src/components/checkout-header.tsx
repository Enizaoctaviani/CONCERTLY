import Link from "next/link";

export function CheckoutHeader({
  backHref,
  backLabel = "Kembali",
  stepLabel,
  icon = "arrow_back",
}: {
  backHref: string;
  backLabel?: string;
  stepLabel: string;
  icon?: string;
}) {
  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
      <div className="max-w-5xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-label-lg text-on-surface-variant hover:text-on-surface"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            {icon}
          </span>
          <span>{backLabel}</span>
        </Link>
        <Link href="/" className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-neon-violet"
            aria-hidden="true"
          >
            confirmation_number
          </span>
          <span className="font-headline text-title-md text-on-surface">
            CONCERTLY
          </span>
        </Link>
        <span className="text-label-sm text-on-surface-variant hidden sm:inline">
          {stepLabel}
        </span>
      </div>
    </header>
  );
}
