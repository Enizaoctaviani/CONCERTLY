import { getAdminSession } from "@/lib/auth";
import { getReservations } from "@/lib/queries";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export async function GET(): Promise<Response> {
  const session = await getAdminSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const reservations = await getReservations();
  const header = [
    "Kode Booking",
    "Pemesan",
    "Email",
    "Konser",
    "Tanggal Konser",
    "Tiket",
    "Total",
    "Status",
    "Dibuat",
  ];
  const lines = [header, ...reservations.map((item) => [
    item.bookingCode,
    item.customerName,
    item.email,
    item.concertTitle,
    item.concertDate,
    item.itemsSummary,
    item.total,
    item.status,
    item.createdAt,
  ])];

  const csv = lines.map((line) => line.map(csvCell).join(",")).join("\r\n");

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=reservasi-concertly.csv",
    },
  });
}
