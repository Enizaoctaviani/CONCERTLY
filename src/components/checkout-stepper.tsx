const STEPS = ["Jumlah Tiket", "Data Pemesan", "Kode Booking"];

export function CheckoutStepper({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Tahapan pemesanan" className="grid grid-cols-3 gap-3">
      {STEPS.map((label, index) => {
        const step = (index + 1) as 1 | 2 | 3;
        const active = step === current;
        const done = step < current;

        if (active) {
          return (
            <div
              key={label}
              className="bg-surface-container border-2 border-neon-violet rounded-md px-4 py-3 flex items-center gap-2.5"
            >
              <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-label-sm flex items-center justify-center shrink-0">
                {step}
              </span>
              <span className="text-label-lg text-on-surface">{label}</span>
            </div>
          );
        }

        return (
          <div
            key={label}
            className="bg-surface-container-low border border-outline-variant rounded-md px-4 py-3 flex items-center gap-2.5"
          >
            {done ? (
              <span
                className="material-symbols-outlined text-success text-title-md"
                aria-hidden="true"
              >
                check_circle
              </span>
            ) : (
              <span className="w-6 h-6 rounded-full bg-surface-container-high text-on-surface-variant text-label-sm flex items-center justify-center shrink-0">
                {step}
              </span>
            )}
            <span className="text-label-lg text-on-surface-variant">{label}</span>
          </div>
        );
      })}
    </nav>
  );
}
