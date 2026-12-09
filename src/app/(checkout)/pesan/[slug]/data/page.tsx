import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { BookingForm } from "@/components/booking-form";
import { CheckoutHeader } from "@/components/checkout-header";
import { CheckoutStepper } from "@/components/checkout-stepper";
import { MAX_TICKETS_PER_ORDER, SERVICE_FEE } from "@/lib/constants";
import { parseItemsParam } from "@/lib/checkout";
import { formatDateId } from "@/lib/format";
import { getConcertBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ items?: string }>;
};

export default async function BookingDataPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const { items: itemsParam } = await searchParams;
  const concert = await getConcertBySlug(slug);
  if (!concert) notFound();

  const requested = parseItemsParam(itemsParam);
  if (!requested) redirect(`/pesan/${slug}`);

  const totalTickets = [...requested.values()].reduce((a, b) => a + b, 0);
  if (totalTickets > MAX_TICKETS_PER_ORDER) redirect(`/pesan/${slug}`);

  const items = [];
  for (const [categoryId, quantity] of requested) {
    const category = concert.categories.find((item) => item.id === categoryId);
    if (!category) redirect(`/pesan/${slug}`);
    if (quantity > category.quota - category.sold) {
      return (
        <>
          <CheckoutHeader
            backHref={`/pesan/${concert.slug}`}
            stepLabel="Langkah 2 dari 3"
          />
          <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-8 py-10 flex flex-col gap-8">
            <CheckoutStepper current={2} />
            <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-4">
              <span
                className="material-symbols-outlined text-warning text-headline-lg"
                aria-hidden="true"
              >
                warning
              </span>
              <h1 className="font-headline text-headline-lg text-on-surface">
                Stok tiket berubah
              </h1>
              <p className="text-body-md text-on-surface-variant">
                Stok {category.name} tersisa {Math.max(0, category.quota - category.sold)}{" "}
                tiket, sedangkan kamu memilih {quantity}. Silakan sesuaikan
                jumlah tiket terlebih dahulu.
              </p>
              <Link
                href={`/pesan/${concert.slug}`}
                className="self-start px-5 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-container text-label-lg"
              >
                Sesuaikan Jumlah Tiket
              </Link>
            </section>
          </main>
        </>
      );
    }
    items.push({
      id: category.id,
      name: category.name,
      price: category.price,
      quantity,
    });
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const total = subtotal + SERVICE_FEE;
  const serialized = items.map((item) => `${item.id}:${item.quantity}`).join(",");

  return (
    <>
      <CheckoutHeader
        backHref={`/pesan/${concert.slug}`}
        stepLabel="Langkah 2 dari 3"
      />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-8 py-8 flex flex-col gap-8">
        <CheckoutStepper current={2} />
        <BookingForm
          slug={concert.slug}
          concertTitle={concert.title}
          dateLabel={formatDateId(concert.date)}
          venue={concert.venue}
          imageUrl={concert.imageUrl}
          items={items}
          itemsParam={serialized}
          serviceFee={SERVICE_FEE}
          total={total}
        />
      </main>
    </>
  );
}
