"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { client, ensureDatabase } from "@/lib/db";
import { slugify } from "@/lib/format";
import { DEFAULT_CONCERT_IMAGE } from "@/lib/images";

export type ConcertFormState = { error?: string };

const concertSchema = z.object({
  title: z.string().trim().min(3, "Nama konser minimal 3 karakter."),
  artist: z.string().trim().min(2, "Nama artis minimal 2 karakter."),
  genre: z.string().trim().min(2, "Genre wajib diisi."),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD."),
  time: z.string().trim().min(4, "Jam mulai wajib diisi."),
  doorsOpen: z.string().trim().min(4, "Jam pintu dibuka wajib diisi."),
  venue: z.string().trim().min(3, "Nama venue minimal 3 karakter."),
  city: z.string().trim().min(2, "Kota wajib diisi."),
  imageUrl: z.string().trim().min(1),
  status: z.enum(["active", "inactive"]),
  description: z.string().trim().min(10, "Deskripsi minimal 10 karakter."),
});

type CategoryInput = {
  name: string;
  description: string;
  price: number;
  quota: number;
  sold: number;
};

function toInt(value: FormDataEntryValue | null): number {
  if (value == null || String(value).trim() === "") return NaN;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : NaN;
}

function parseConcertForm(formData: FormData):
  | { error: string }
  | {
      fields: z.infer<typeof concertSchema>;
      categories: CategoryInput[];
    } {
  const parsed = concertSchema.safeParse({
    title: formData.get("title"),
    artist: formData.get("artist"),
    genre: formData.get("genre"),
    date: formData.get("date"),
    time: formData.get("time"),
    doorsOpen: formData.get("doorsOpen"),
    venue: formData.get("venue"),
    city: formData.get("city"),
    imageUrl: formData.get("imageUrl") || DEFAULT_CONCERT_IMAGE,
    status: formData.get("status") || "active",
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data konser tidak valid." };
  }

  const names = formData.getAll("categoryName");
  const descriptions = formData.getAll("categoryDescription");
  const prices = formData.getAll("categoryPrice");
  const quotas = formData.getAll("categoryQuota");
  const solds = formData.getAll("categorySold");

  if (names.length === 0) {
    return { error: "Tambahkan minimal satu kategori tiket." };
  }

  const categories: CategoryInput[] = [];
  for (let index = 0; index < names.length; index += 1) {
    const name = String(names[index] ?? "").trim();
    const price = toInt(prices[index] ?? null);
    const quota = toInt(quotas[index] ?? null);
    const sold = toInt(solds[index] ?? 0);

    if (name.length < 2) {
      return { error: `Nama kategori #${index + 1} minimal 2 karakter.` };
    }
    if (!Number.isFinite(price) || price < 0) {
      return { error: `Harga kategori "${name}" harus angka non-negatif.` };
    }
    if (!Number.isFinite(quota) || quota < 0) {
      return { error: `Kuota kategori "${name}" harus angka non-negatif.` };
    }
    if (!Number.isFinite(sold) || sold < 0) {
      return { error: `Tiket terjual "${name}" harus angka non-negatif.` };
    }
    if (sold > quota) {
      return {
        error: `Tiket terjual "${name}" tidak boleh melebihi kuota (${quota}).`,
      };
    }

    categories.push({
      name,
      description: String(descriptions[index] ?? "").trim(),
      price,
      quota,
      sold,
    });
  }

  return { fields: parsed.data, categories };
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "konser";
  let candidate = base;
  for (let attempt = 2; attempt < 100; attempt += 1) {
    const existing = await client.execute({
      sql: "SELECT id FROM concerts WHERE slug = ? LIMIT 1",
      args: [candidate],
    });
    if (existing.rows.length === 0) return candidate;
    candidate = `${base}-${attempt}`;
  }
  return `${base}-${Date.now()}`;
}

function touchConcertPaths(): void {
  revalidatePath("/");
  revalidatePath("/konser");
  revalidatePath("/riwayat");
  revalidatePath("/admin");
  revalidatePath("/admin/konser");
}

export async function createConcertAction(
  _prevState: ConcertFormState,
  formData: FormData,
): Promise<ConcertFormState> {
  await ensureDatabase();

  const parsed = parseConcertForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  const { fields, categories } = parsed;
  const slug = await uniqueSlug(fields.title);
  const now = new Date().toISOString();

  const transaction = await client.transaction("write");
  try {
    const inserted = await transaction.execute({
      sql: `INSERT INTO concerts
        (slug, title, artist, genre, description, date, time, doors_open, venue, city, image_url, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING id`,
      args: [
        slug,
        fields.title,
        fields.artist,
        fields.genre,
        fields.description,
        fields.date,
        fields.time,
        fields.doorsOpen,
        fields.venue,
        fields.city,
        fields.imageUrl,
        fields.status,
        now,
      ],
    });
    const concertId = Number(inserted.rows[0].id);

    let sortOrder = 0;
    for (const category of categories) {
      await transaction.execute({
        sql: `INSERT INTO ticket_categories
          (concert_id, name, description, price, quota, sold, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          concertId,
          category.name,
          category.description,
          category.price,
          category.quota,
          category.sold,
          sortOrder,
        ],
      });
      sortOrder += 1;
    }

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }

  touchConcertPaths();
  redirect("/admin/konser?created=1");
}

export async function updateConcertAction(
  _prevState: ConcertFormState,
  formData: FormData,
): Promise<ConcertFormState> {
  await ensureDatabase();

  const id = toInt(formData.get("id"));
  if (!Number.isFinite(id) || id <= 0) {
    return { error: "Konser tidak valid." };
  }

  const parsed = parseConcertForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  const existing = await client.execute({
    sql: "SELECT id, slug FROM concerts WHERE id = ? LIMIT 1",
    args: [id],
  });
  if (existing.rows.length === 0) {
    return { error: "Konser tidak ditemukan." };
  }

  const { fields, categories } = parsed;

  const transaction = await client.transaction("write");
  try {
    await transaction.execute({
      sql: `UPDATE concerts SET
        title = ?, artist = ?, genre = ?, description = ?, date = ?, time = ?,
        doors_open = ?, venue = ?, city = ?, image_url = ?, status = ?
        WHERE id = ?`,
      args: [
        fields.title,
        fields.artist,
        fields.genre,
        fields.description,
        fields.date,
        fields.time,
        fields.doorsOpen,
        fields.venue,
        fields.city,
        fields.imageUrl,
        fields.status,
        id,
      ],
    });

    await transaction.execute({
      sql: "DELETE FROM ticket_categories WHERE concert_id = ?",
      args: [id],
    });

    let sortOrder = 0;
    for (const category of categories) {
      await transaction.execute({
        sql: `INSERT INTO ticket_categories
          (concert_id, name, description, price, quota, sold, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          id,
          category.name,
          category.description,
          category.price,
          category.quota,
          category.sold,
          sortOrder,
        ],
      });
      sortOrder += 1;
    }

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }

  touchConcertPaths();
  revalidatePath(`/konser/${existing.rows[0].slug}`);
  redirect("/admin/konser?updated=1");
}

export async function deleteConcertAction(formData: FormData): Promise<void> {
  await ensureDatabase();

  const id = toInt(formData.get("id"));
  if (!Number.isFinite(id) || id <= 0) {
    redirect("/admin/konser?error=invalid");
  }

  const reservations = await client.execute({
    sql: "SELECT COUNT(*) AS count FROM reservations WHERE concert_id = ?",
    args: [id],
  });
  if (Number(reservations.rows[0]?.count ?? 0) > 0) {
    redirect("/admin/konser?error=has-reservations");
  }

  await client.execute({
    sql: "DELETE FROM concerts WHERE id = ?",
    args: [id],
  });

  touchConcertPaths();
  redirect("/admin/konser?deleted=1");
}
