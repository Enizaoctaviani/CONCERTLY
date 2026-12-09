import { notFound } from "next/navigation";

import { CheckoutHeader } from "@/components/checkout-header";
import { CheckoutStepper } from "@/components/checkout-stepper";
import { QuantitySelector } from "@/components/quantity-selector";
import { getConcertBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string }>;
};

export default async function SelectQuantityPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const { category } = await searchParams;
  const concert = await getConcertBySlug(slug);
  if (!concert) notFound();

  const initialCategoryId = category ? Number(category) : undefined;

  return (
    <>
      <CheckoutHeader
        backHref={`/konser/${concert.slug}`}
        stepLabel="Langkah 1 dari 3"
      />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-8 py-8 flex flex-col gap-8">
        <CheckoutStepper current={1} />
        <QuantitySelector
          slug={concert.slug}
          title={concert.title}
          date={concert.date}
          venue={concert.venue}
          imageUrl={concert.imageUrl}
          categories={concert.categories}
          initialCategoryId={
            Number.isFinite(initialCategoryId) ? initialCategoryId : undefined
          }
        />
      </main>
    </>
  );
}
