"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { MAX_TICKETS_PER_ORDER, SERVICE_FEE } from "@/lib/constants";
import { client, ensureDatabase } from "@/lib/db";
import { randomBookingCode } from "@/lib/password";
import { getConcertBySlug } from "@/lib/queries";

export type BookingState = { error?: string };

const bookingSchema = z.object({
  slug: z.string().trim().min(1),
  items: z.string().trim().min(1),
  name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama lengkap terlalu panjang."),
  email: z.string().trim().email("Format email tidak valid."),
  phone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp tidak valid.")
    .max(20, "Nomor WhatsApp terlalu panjang."),
  identityNumber: z
    .string()
    .trim()
    .min(8, "Nomor identitas minimal 8 karakter.")
    .max(32, "Nomor identitas terlalu panjang."),
  paymentMethod: z.enum(["va", "qris"], {
    message: "Pilih metode pembayaran.",
  }),
});

function parseItems(raw: string): Map<number, number> | null {
  const map = new Map<number, number>();
  for (const part of raw.split(",")) {
    const [idPart, qtyPart] = part.split(":");
    const id = Number(idPart);
    const qty = Number(qtyPart);
    if (!Number.isInteger(id) || id <= 0) return null;
    if (!Number.isInteger(qty) || qty <= 0) return null;
    map.set(id, (map.get(id) ?? 0) + qty);
  }
  return map.size > 0 ? map : null;
}

async function nextBookingCode(): Promise<string> {
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const code = randomBookingCode();
    const existing = await client.execute({
      sql: "SELECT id FROM reservations WHERE booking_code = ? LIMIT 1",
      args: [code],
    });
    if (existing.rows.length === 0) return code;
  }
  throw new Error("Tidak dapat membuat kode booking unik.");
}

export async function createBooking(
  _prevState: BookingState,
  formData: FormData,
): Promise<BookingState> {
  await ensureDatabase();

  const parsed = bookingSchema.safeParse({
    slug: formData.get("slug"),
    items: formData.get("items"),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    identityNumber: formData.get("identityNumber"),
    paymentMethod: formData.get("paymentMethod"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const { slug, items, name, email, phone, identityNumber, paymentMethod } =
    parsed.data;

  const requested = parseItems(items);
  if (!requested) {
    return { error: "Pilihan tiket tidak valid." };
  }

  const totalTickets = [...requested.values()].reduce((a, b) => a + b, 0);
  if (totalTickets > MAX_TICKETS_PER_ORDER) {
    return {
      error: `Maksimal ${MAX_TICKETS_PER_ORDER} tiket per transaksi.`,
    };
  }

  const concert = await getConcertBySlug(slug);
  if (!concert) return { error: "Konser tidak ditemukan." };

  const selected: {
    categoryId: number;
    name: string;
    price: number;
    quantity: number;
  }[] = [];

  for (const [categoryId, quantity] of requested) {
    const category = concert.categories.find((item) => item.id === categoryId);
    if (!category) {
      return { error: "Kategori tiket tidak ditemukan pada konser ini." };
    }
    const stock = category.quota - category.sold;
    if (quantity > stock) {
      return {
        error: `Stok ${category.name} tersisa ${Math.max(0, stock)} tiket.`,
      };
    }
    selected.push({
      categoryId: category.id,
      name: category.name,
      price: category.price,
      quantity,
    });
  }

  const subtotal = selected.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const total = subtotal + SERVICE_FEE;
  const bookingCode = await nextBookingCode();

  const transaction = await client.transaction("write");
  try {
    for (const item of selected) {
      const update = await transaction.execute({
        sql: `UPDATE ticket_categories
          SET sold = sold + ?
          WHERE id = ? AND concert_id = ? AND sold + ? <= quota`,
        args: [item.quantity, item.categoryId, concert.id, item.quantity],
      });
      if (Number(update.rowsAffected) !== 1) {
        throw new Error("STOCK_UNAVAILABLE");
      }
    }

    const inserted = await transaction.execute({
      sql: `INSERT INTO reservations
        (booking_code, concert_id, customer_name, email, phone, identity_number,
         payment_method, subtotal, service_fee, total, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
        RETURNING id`,
      args: [
        bookingCode,
        concert.id,
        name,
        email,
        phone,
        identityNumber,
        paymentMethod,
        subtotal,
        SERVICE_FEE,
        total,
        new Date().toISOString(),
      ],
    });
    const reservationId = Number(inserted.rows[0].id);

    for (const item of selected) {
      await transaction.execute({
        sql: `INSERT INTO reservation_items
          (reservation_id, category_id, category_name, quantity, unit_price)
          VALUES (?, ?, ?, ?, ?)`,
        args: [
          reservationId,
          item.categoryId,
          item.name,
          item.quantity,
          item.price,
        ],
      });
    }

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    if (error instanceof Error && error.message === "STOCK_UNAVAILABLE") {
      return {
        error:
          "Stok tiket baru saja berkurang. Silakan kembali dan pilih jumlah lain.",
      };
    }
    throw error;
  }

  redirect(`/konfirmasi/${bookingCode}`);
}
