"use server";

import { revalidatePath } from "next/cache";

import { RESERVATION_STATUSES, type ReservationStatus } from "@/lib/constants";
import { client, ensureDatabase } from "@/lib/db";

export async function updateReservationStatusAction(
  formData: FormData,
): Promise<void> {
  await ensureDatabase();

  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");

  if (!Number.isInteger(id) || id <= 0) return;
  if (!RESERVATION_STATUSES.includes(status as ReservationStatus)) return;

  await client.execute({
    sql: "UPDATE reservations SET status = ? WHERE id = ?",
    args: [status, id],
  });

  revalidatePath("/admin");
  revalidatePath("/admin/reservasi");
  revalidatePath("/riwayat");
}
