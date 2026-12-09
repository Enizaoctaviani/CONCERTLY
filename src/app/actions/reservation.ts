"use server";

import { revalidatePath } from "next/cache";

import { client, ensureDatabase } from "@/lib/db";

export async function markReservationAsPaid(formData: FormData): Promise<void> {
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return;

  await ensureDatabase();
  await client.execute({
    sql: "UPDATE reservations SET status = 'paid' WHERE booking_code = ? AND status = 'pending'",
    args: [code],
  });

  revalidatePath(`/konfirmasi/${code}`);
  revalidatePath("/riwayat");
  revalidatePath("/admin");
  revalidatePath("/admin/reservasi");
}
