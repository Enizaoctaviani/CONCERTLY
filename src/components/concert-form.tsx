"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import {
  createConcertAction,
  updateConcertAction,
  type ConcertFormState,
} from "@/app/actions/concerts";
import { CONCERT_IMAGES, DEFAULT_CONCERT_IMAGE } from "@/lib/images";

export type EditableCategory = {
  name: string;
  description: string;
  price: number;
  quota: number;
  sold: number;
};

export type EditableConcert = {
  id: number;
  title: string;
  artist: string;
  genre: string;
  description: string;
  date: string;
  time: string;
  doorsOpen: string;
  venue: string;
  city: string;
  imageUrl: string;
  status: string;
  categories: EditableCategory[];
};

type CategoryDraft = EditableCategory & { key: string };

const initialState: ConcertFormState = {};

function newKey(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const inputClass =
  "w-full px-4 py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-body-md focus:border-neon-violet focus:ring-1 focus:ring-neon-violet focus:outline-none";

const labelClass = "text-label-sm text-on-surface-variant";

export function ConcertForm({
  mode,
  concert,
}: {
  mode: "create" | "edit";
  concert?: EditableConcert;
}) {
  const action = mode === "create" ? createConcertAction : updateConcertAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const [categories, setCategories] = useState<CategoryDraft[]>(() => {
    const source =
      concert && concert.categories.length > 0
        ? concert.categories
        : [
            {
              name: "",
              description: "",
              price: 0,
              quota: 0,
              sold: 0,
            },
          ];
    return source.map((category) => ({ ...category, key: newKey() }));
  });

  function updateCategory(
    key: string,
    patch: Partial<EditableCategory>,
  ): void {
    setCategories((current) =>
      current.map((category) =>
        category.key === key ? { ...category, ...patch } : category,
      ),
    );
  }

  function addCategory(): void {
    setCategories((current) => [
      ...current,
      {
        key: newKey(),
        name: "",
        description: "",
        price: 0,
        quota: 0,
        sold: 0,
      },
    ]);
  }

  function removeCategory(key: string): void {
    setCategories((current) =>
      current.length <= 1
        ? current
        : current.filter((category) => category.key !== key),
    );
  }

  const currentImage = concert?.imageUrl;
  const hasCustomImage =
    Boolean(currentImage) &&
    !CONCERT_IMAGES.some((image) => image.value === currentImage);
  const imageOptions: { value: string; label: string }[] = hasCustomImage
    ? [{ value: currentImage as string, label: "Gambar saat ini" }, ...CONCERT_IMAGES]
    : [...CONCERT_IMAGES];

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {concert ? <input type="hidden" name="id" value={concert.id} /> : null}

      <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">
            Informasi Konser
          </h2>
          <p className="text-body-md text-on-surface-variant mt-1">
            Data ini tampil pada halaman publik dan halaman detail konser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-2 md:col-span-2">
            <span className={labelClass}>Nama Konser</span>
            <input
              name="title"
              required
              minLength={3}
              defaultValue={concert?.title ?? ""}
              placeholder="Contoh: Neon Horizon World Tour"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Artis / Penampil</span>
            <input
              name="artist"
              required
              minLength={2}
              defaultValue={concert?.artist ?? ""}
              placeholder="Raisa & Synthetix"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Genre</span>
            <input
              name="genre"
              required
              defaultValue={concert?.genre ?? ""}
              placeholder="Pop & Elektronik"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Tanggal</span>
            <input
              type="date"
              name="date"
              required
              defaultValue={concert?.date ?? ""}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Jam Mulai</span>
            <input
              type="time"
              name="time"
              required
              defaultValue={concert?.time ?? ""}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Pintu Dibuka</span>
            <input
              type="time"
              name="doorsOpen"
              required
              defaultValue={concert?.doorsOpen ?? ""}
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Status Penjualan</span>
            <select
              name="status"
              defaultValue={concert?.status ?? "active"}
              className={inputClass}
            >
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Kota</span>
            <input
              name="city"
              required
              defaultValue={concert?.city ?? ""}
              placeholder="Jakarta"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={labelClass}>Venue</span>
            <input
              name="venue"
              required
              defaultValue={concert?.venue ?? ""}
              placeholder="Stadion Utama GBK"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2 md:col-span-2">
            <span className={labelClass}>Gambar Konser</span>
            <select
              name="imageUrl"
              defaultValue={concert?.imageUrl ?? DEFAULT_CONCERT_IMAGE}
              className={inputClass}
            >
              {imageOptions.map((image) => (
                <option key={image.value} value={image.value}>
                  {image.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 md:col-span-2">
            <span className={labelClass}>Deskripsi</span>
            <textarea
              name="description"
              required
              minLength={10}
              rows={4}
              defaultValue={concert?.description ?? ""}
              placeholder="Ceritakan konsep pertunjukan, line-up, dan info penting lainnya."
              className={inputClass}
            />
          </label>
        </div>
      </section>

      <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              Kategori &amp; Kuota Tiket
            </h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              Atur harga, kuota, dan jumlah tiket terjual per kategori.
            </p>
          </div>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-surface-container border border-outline-variant text-on-surface hover:border-neon-violet text-label-lg"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              add
            </span>
            Tambah Kategori
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {categories.map((category, index) => (
            <div
              key={category.key}
              className="bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-label-lg text-on-surface">
                  Kategori #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeCategory(category.key)}
                  disabled={categories.length <= 1}
                  aria-label="Hapus kategori"
                  className="p-1.5 rounded-md text-on-surface-variant hover:text-error disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    delete
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <label className="flex flex-col gap-1.5 md:col-span-5">
                  <span className={labelClass}>Nama Kategori</span>
                  <input
                    name="categoryName"
                    required
                    value={category.name}
                    onChange={(event) =>
                      updateCategory(category.key, { name: event.target.value })
                    }
                    placeholder="Festival A (Standing)"
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1.5 md:col-span-3">
                  <span className={labelClass}>Harga (Rp)</span>
                  <input
                    type="number"
                    name="categoryPrice"
                    required
                    min={0}
                    step={1000}
                    value={category.price}
                    onChange={(event) =>
                      updateCategory(category.key, {
                        price: Number(event.target.value),
                      })
                    }
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1.5 md:col-span-2">
                  <span className={labelClass}>Kuota</span>
                  <input
                    type="number"
                    name="categoryQuota"
                    required
                    min={0}
                    value={category.quota}
                    onChange={(event) =>
                      updateCategory(category.key, {
                        quota: Number(event.target.value),
                      })
                    }
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1.5 md:col-span-2">
                  <span className={labelClass}>Terjual</span>
                  <input
                    type="number"
                    name="categorySold"
                    required
                    min={0}
                    value={category.sold}
                    onChange={(event) =>
                      updateCategory(category.key, {
                        sold: Number(event.target.value),
                      })
                    }
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1.5 md:col-span-12">
                  <span className={labelClass}>Deskripsi Kategori</span>
                  <input
                    name="categoryDescription"
                    value={category.description}
                    onChange={(event) =>
                      updateCategory(category.key, {
                        description: event.target.value,
                      })
                    }
                    placeholder="Area berdiri dekat panggung utama dengan jalur masuk prioritas."
                    className={inputClass}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
        <p className="text-label-sm text-on-surface-variant">
          Tiket terjual tidak boleh melebihi kuota. Stok tersedia dihitung
          otomatis dari kuota dikurangi tiket terjual.
        </p>
      </section>

      {state.error ? (
        <div
          role="alert"
          className="rounded-md border border-error-container bg-error-container/40 px-4 py-3 text-label-lg text-on-error-container"
        >
          {state.error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href="/admin/konser"
          className="px-5 py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface hover:border-neon-violet text-label-lg"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-container text-label-lg disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {pending
            ? "Menyimpan..."
            : mode === "create"
              ? "Simpan Konser"
              : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}
