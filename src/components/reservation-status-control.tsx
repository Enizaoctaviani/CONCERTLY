"use client";

import { useTransition } from "react";

import { updateReservationStatusAction } from "@/app/actions/reservations";
import { RESERVATION_STATUSES } from "@/lib/constants";
import { RESERVATION_STATUS_META } from "@/lib/format";

export function ReservationStatusControl({
  id,
  status,
}: {
  id: number;
  status: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      defaultValue={status}
      disabled={pending}
      aria-label="Ubah status reservasi"
      onChange={(event) => {
        const formData = new FormData();
        formData.set("id", String(id));
        formData.set("status", event.target.value);
        startTransition(() => {
          updateReservationStatusAction(formData);
        });
      }}
      className="px-2.5 py-1.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none disabled:opacity-60"
    >
      {RESERVATION_STATUSES.map((value) => (
        <option key={value} value={value}>
          {RESERVATION_STATUS_META[value]?.label ?? value}
        </option>
      ))}
    </select>
  );
}
