const rupiah = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

export function formatRupiah(value: number): string {
  return `Rp ${rupiah.format(Math.round(value))}`;
}

export function formatDateId(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeId(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function stockOf(category: { quota: number; sold: number }): number {
  return Math.max(0, category.quota - category.sold);
}

export function stockBadge(category: { quota: number; sold: number }): {
  label: string;
  className: string;
  available: boolean;
} {
  const stock = stockOf(category);
  if (stock <= 0) {
    return {
      label: "Habis",
      className: "bg-error-container text-on-error-container",
      available: false,
    };
  }
  if (stock <= 20) {
    return {
      label: `Sisa ${stock}`,
      className: "bg-warning-container text-on-warning-container",
      available: true,
    };
  }
  return {
    label: "Tersedia",
    className: "bg-success-container text-on-success-container",
    available: true,
  };
}

export function concertBadge(quota: number, sold: number): {
  label: string;
  className: string;
} {
  if (quota <= 0 || sold >= quota) {
    return { label: "Habis", className: "bg-error-container text-on-error-container" };
  }
  if (sold / quota >= 0.85) {
    return {
      label: "Hampir Habis",
      className: "bg-warning-container text-on-warning-container",
    };
  }
  return {
    label: "Tersedia",
    className: "bg-success-container text-on-success-container",
  };
}

export const RESERVATION_STATUS_META: Record<
  string,
  { label: string; className: string }
> = {
  pending: {
    label: "Menunggu Bayar",
    className: "bg-warning-container text-on-warning-container",
  },
  paid: {
    label: "Lunas",
    className: "bg-success-container text-on-success-container",
  },
  cancelled: {
    label: "Dibatalkan",
    className: "bg-error-container text-on-error-container",
  },
  completed: {
    label: "Selesai",
    className: "bg-surface-container-highest text-on-surface-variant",
  },
};

export function reservationStatusMeta(status: string) {
  return (
    RESERVATION_STATUS_META[status] ?? {
      label: status,
      className: "bg-surface-container-highest text-on-surface-variant",
    }
  );
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}
