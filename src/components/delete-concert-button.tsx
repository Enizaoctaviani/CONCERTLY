"use client";

import { deleteConcertAction } from "@/app/actions/concerts";

export function DeleteConcertButton({ id }: { id: number }) {
  return (
    <form action={deleteConcertAction} className="inline-flex">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        aria-label="Hapus konser"
        title="Hapus konser"
        className="p-2 rounded-md bg-surface-container-high border border-outline-variant text-on-surface-variant hover:border-error"
      >
        <span
          className="material-symbols-outlined text-title-md"
          aria-hidden="true"
        >
          delete
        </span>
      </button>
    </form>
  );
}
