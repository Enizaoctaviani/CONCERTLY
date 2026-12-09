import { notFound } from "next/navigation";

import { ConcertForm } from "@/components/concert-form";
import { getConcertById } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditConcertPage({ params }: PageProps) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const concert = await getConcertById(numericId);
  if (!concert) notFound();

  return (
    <>
      <header>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
          Edit Konser
        </h1>
        <p className="text-body-md text-on-surface-variant mt-1">
          Perbarui informasi {concert.title} beserta kategori dan kuota tiketnya.
        </p>
      </header>
      <ConcertForm
        mode="edit"
        concert={{
          id: concert.id,
          title: concert.title,
          artist: concert.artist,
          genre: concert.genre,
          description: concert.description,
          date: concert.date,
          time: concert.time,
          doorsOpen: concert.doorsOpen,
          venue: concert.venue,
          city: concert.city,
          imageUrl: concert.imageUrl,
          status: concert.status,
          categories: concert.categories.map((category) => ({
            name: category.name,
            description: category.description,
            price: category.price,
            quota: category.quota,
            sold: category.sold,
          })),
        }}
      />
    </>
  );
}
