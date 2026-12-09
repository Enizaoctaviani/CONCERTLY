import "server-only";

import { client, ensureDatabase } from "./db";

export type TicketCategoryRow = {
  id: number;
  concertId: number;
  name: string;
  description: string;
  price: number;
  quota: number;
  sold: number;
  sortOrder: number;
};

export type ConcertRow = {
  id: number;
  slug: string;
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
  createdAt: string;
};

export type ConcertWithStats = ConcertRow & {
  quota: number;
  sold: number;
  remaining: number;
  minPrice: number;
  categoryCount: number;
};

export type ConcertDetail = ConcertWithStats & {
  categories: TicketCategoryRow[];
};

export type ReservationItemRow = {
  id: number;
  categoryId: number;
  categoryName: string;
  quantity: number;
  unitPrice: number;
};

export type ReservationRow = {
  id: number;
  bookingCode: string;
  concertId: number;
  customerName: string;
  email: string;
  phone: string;
  identityNumber: string;
  paymentMethod: string;
  subtotal: number;
  serviceFee: number;
  total: number;
  status: string;
  createdAt: string;
};

export type ReservationWithConcert = ReservationRow & {
  concertTitle: string;
  concertSlug: string;
  concertDate: string;
  concertTime: string;
  concertVenue: string;
  concertCity: string;
  concertImage: string;
  itemsSummary: string;
};

function num(value: unknown): number {
  return value == null ? 0 : Number(value);
}

function str(value: unknown): string {
  return value == null ? "" : String(value);
}

function mapConcert(row: Record<string, unknown>): ConcertWithStats {
  const quota = num(row.quota);
  const sold = num(row.sold);
  return {
    id: num(row.id),
    slug: str(row.slug),
    title: str(row.title),
    artist: str(row.artist),
    genre: str(row.genre),
    description: str(row.description),
    date: str(row.date),
    time: str(row.time),
    doorsOpen: str(row.doors_open),
    venue: str(row.venue),
    city: str(row.city),
    imageUrl: str(row.image_url),
    status: str(row.status),
    createdAt: str(row.created_at),
    quota,
    sold,
    remaining: Math.max(0, quota - sold),
    minPrice: num(row.min_price),
    categoryCount: num(row.category_count),
  };
}

function mapCategory(row: Record<string, unknown>): TicketCategoryRow {
  return {
    id: num(row.id),
    concertId: num(row.concert_id),
    name: str(row.name),
    description: str(row.description),
    price: num(row.price),
    quota: num(row.quota),
    sold: num(row.sold),
    sortOrder: num(row.sort_order),
  };
}

function mapReservation(row: Record<string, unknown>): ReservationRow {
  return {
    id: num(row.id),
    bookingCode: str(row.booking_code),
    concertId: num(row.concert_id),
    customerName: str(row.customer_name),
    email: str(row.email),
    phone: str(row.phone),
    identityNumber: str(row.identity_number),
    paymentMethod: str(row.payment_method),
    subtotal: num(row.subtotal),
    serviceFee: num(row.service_fee),
    total: num(row.total),
    status: str(row.status),
    createdAt: str(row.created_at),
  };
}

type ConcertFilter = {
  q?: string;
  city?: string;
  genre?: string;
  sort?: string;
  status?: string;
};

export async function getConcerts(
  filter: ConcertFilter = {},
): Promise<ConcertWithStats[]> {
  await ensureDatabase();

  const clauses: string[] = [];
  const args: (string | number)[] = [];

  const status = filter.status ?? "active";
  if (status !== "all") {
    clauses.push("c.status = ?");
    args.push(status);
  }
  if (filter.city) {
    clauses.push("c.city = ?");
    args.push(filter.city);
  }
  if (filter.genre) {
    clauses.push("c.genre = ?");
    args.push(filter.genre);
  }
  if (filter.q) {
    clauses.push(
      "(c.title LIKE ? OR c.artist LIKE ? OR c.venue LIKE ? OR c.city LIKE ?)",
    );
    const like = `%${filter.q}%`;
    args.push(like, like, like, like);
  }

  let orderBy = "c.date ASC";
  if (filter.sort === "price") orderBy = "min_price ASC, c.date ASC";
  else if (filter.sort === "popular") orderBy = "sold DESC, c.date ASC";

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const result = await client.execute({
    sql: `SELECT c.*,
      COALESCE(SUM(t.quota), 0) AS quota,
      COALESCE(SUM(t.sold), 0) AS sold,
      COALESCE(MIN(t.price), 0) AS min_price,
      COUNT(t.id) AS category_count
      FROM concerts c
      LEFT JOIN ticket_categories t ON t.concert_id = c.id
      ${where}
      GROUP BY c.id
      ORDER BY ${orderBy}`,
    args,
  });

  return result.rows.map((row) => mapConcert(row as Record<string, unknown>));
}

export async function getConcertBySlug(
  slug: string,
): Promise<ConcertDetail | null> {
  await ensureDatabase();

  const result = await client.execute({
    sql: `SELECT c.*,
      COALESCE(SUM(t.quota), 0) AS quota,
      COALESCE(SUM(t.sold), 0) AS sold,
      COALESCE(MIN(t.price), 0) AS min_price,
      COUNT(t.id) AS category_count
      FROM concerts c
      LEFT JOIN ticket_categories t ON t.concert_id = c.id
      WHERE c.slug = ?
      GROUP BY c.id
      LIMIT 1`,
    args: [slug],
  });

  if (result.rows.length === 0) return null;
  const concert = mapConcert(result.rows[0] as Record<string, unknown>);
  const categories = await getCategories(concert.id);
  return { ...concert, categories };
}

export async function getConcertById(
  id: number,
): Promise<ConcertDetail | null> {
  await ensureDatabase();

  const result = await client.execute({
    sql: `SELECT c.*,
      COALESCE(SUM(t.quota), 0) AS quota,
      COALESCE(SUM(t.sold), 0) AS sold,
      COALESCE(MIN(t.price), 0) AS min_price,
      COUNT(t.id) AS category_count
      FROM concerts c
      LEFT JOIN ticket_categories t ON t.concert_id = c.id
      WHERE c.id = ?
      GROUP BY c.id
      LIMIT 1`,
    args: [id],
  });

  if (result.rows.length === 0) return null;
  const concert = mapConcert(result.rows[0] as Record<string, unknown>);
  const categories = await getCategories(concert.id);
  return { ...concert, categories };
}

export async function getCategories(
  concertId: number,
): Promise<TicketCategoryRow[]> {
  const result = await client.execute({
    sql: "SELECT * FROM ticket_categories WHERE concert_id = ? ORDER BY sort_order ASC, id ASC",
    args: [concertId],
  });
  return result.rows.map((row) => mapCategory(row as Record<string, unknown>));
}

export async function getFilterOptions(): Promise<{
  cities: string[];
  genres: string[];
}> {
  await ensureDatabase();
  const [cities, genres] = await Promise.all([
    client.execute(
      "SELECT DISTINCT city FROM concerts WHERE status = 'active' ORDER BY city ASC",
    ),
    client.execute(
      "SELECT DISTINCT genre FROM concerts WHERE status = 'active' ORDER BY genre ASC",
    ),
  ]);
  return {
    cities: cities.rows.map((row) => str((row as Record<string, unknown>).city)),
    genres: genres.rows.map((row) =>
      str((row as Record<string, unknown>).genre),
    ),
  };
}

export async function getReservationByCode(
  code: string,
): Promise<{
  reservation: ReservationRow;
  concert: ConcertRow;
  items: ReservationItemRow[];
} | null> {
  await ensureDatabase();

  const result = await client.execute({
    sql: `SELECT r.*, c.title AS concert_title, c.slug AS concert_slug,
        c.date AS concert_date, c.time AS concert_time,
        c.venue AS concert_venue, c.city AS concert_city,
        c.image_url AS concert_image
      FROM reservations r
      JOIN concerts c ON c.id = r.concert_id
      WHERE r.booking_code = ?
      LIMIT 1`,
    args: [code],
  });

  if (result.rows.length === 0) return null;
  const row = result.rows[0] as Record<string, unknown>;
  const reservation = mapReservation(row);

  const itemResult = await client.execute({
    sql: "SELECT * FROM reservation_items WHERE reservation_id = ? ORDER BY id ASC",
    args: [reservation.id],
  });
  const items = itemResult.rows.map((item) => {
    const r = item as Record<string, unknown>;
    return {
      id: num(r.id),
      categoryId: num(r.category_id),
      categoryName: str(r.category_name),
      quantity: num(r.quantity),
      unitPrice: num(r.unit_price),
    };
  });

  const concert: ConcertRow = {
    id: reservation.concertId,
    slug: str(row.concert_slug),
    title: str(row.concert_title),
    artist: "",
    genre: "",
    description: "",
    date: str(row.concert_date),
    time: str(row.concert_time),
    doorsOpen: "",
    venue: str(row.concert_venue),
    city: str(row.concert_city),
    imageUrl: str(row.concert_image),
    status: "active",
    createdAt: "",
  };

  return { reservation, concert, items };
}

export async function getReservations(
  filter: { q?: string; status?: string } = {},
): Promise<ReservationWithConcert[]> {
  await ensureDatabase();

  const clauses: string[] = [];
  const args: string[] = [];

  if (filter.status && filter.status !== "all") {
    clauses.push("r.status = ?");
    args.push(filter.status);
  }
  if (filter.q) {
    clauses.push(
      "(r.booking_code LIKE ? OR r.customer_name LIKE ? OR r.email LIKE ?)",
    );
    const like = `%${filter.q}%`;
    args.push(like, like, like);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const result = await client.execute({
    sql: `SELECT r.*, c.title AS concert_title, c.slug AS concert_slug,
        c.date AS concert_date, c.time AS concert_time,
        c.venue AS concert_venue, c.city AS concert_city,
        c.image_url AS concert_image,
        (SELECT group_concat(category_name || ' x' || quantity, ', ')
          FROM reservation_items ri WHERE ri.reservation_id = r.id) AS items_summary
      FROM reservations r
      JOIN concerts c ON c.id = r.concert_id
      ${where}
      ORDER BY r.created_at DESC, r.id DESC`,
    args,
  });

  return result.rows.map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      ...mapReservation(row),
      concertTitle: str(row.concert_title),
      concertSlug: str(row.concert_slug),
      concertDate: str(row.concert_date),
      concertTime: str(row.concert_time),
      concertVenue: str(row.concert_venue),
      concertCity: str(row.concert_city),
      concertImage: str(row.concert_image),
      itemsSummary: str(row.items_summary),
    };
  });
}

export async function getDashboardStats(): Promise<{
  revenue: number;
  ticketsSold: number;
  activeConcerts: number;
  pendingReservations: number;
  totalCapacity: number;
  topConcerts: { title: string; quota: number; sold: number }[];
  recentReservations: ReservationWithConcert[];
}> {
  await ensureDatabase();

  const [revenue, tickets, active, pending, capacity, top, recent] =
    await Promise.all([
      client.execute(
        "SELECT COALESCE(SUM(total), 0) AS v FROM reservations WHERE status IN ('paid', 'completed')",
      ),
      client.execute(
        `SELECT COALESCE(SUM(ri.quantity), 0) AS v
         FROM reservation_items ri
         JOIN reservations r ON r.id = ri.reservation_id
         WHERE r.status IN ('paid', 'completed')`,
      ),
      client.execute(
        "SELECT COUNT(*) AS v FROM concerts WHERE status = 'active'",
      ),
      client.execute(
        "SELECT COUNT(*) AS v FROM reservations WHERE status = 'pending'",
      ),
      client.execute(
        `SELECT COALESCE(SUM(t.quota), 0) AS v
         FROM ticket_categories t
         JOIN concerts c ON c.id = t.concert_id
         WHERE c.status = 'active'`,
      ),
      client.execute(
        `SELECT c.title AS title,
            COALESCE(SUM(t.quota), 0) AS quota,
            COALESCE(SUM(t.sold), 0) AS sold
         FROM concerts c
         LEFT JOIN ticket_categories t ON t.concert_id = c.id
         WHERE c.status = 'active'
         GROUP BY c.id
         ORDER BY (CAST(SUM(t.sold) AS REAL) / MAX(SUM(t.quota), 1)) DESC
         LIMIT 4`,
      ),
      getReservations(),
    ]);

  return {
    revenue: num(revenue.rows[0]?.v),
    ticketsSold: num(tickets.rows[0]?.v),
    activeConcerts: num(active.rows[0]?.v),
    pendingReservations: num(pending.rows[0]?.v),
    totalCapacity: num(capacity.rows[0]?.v),
    topConcerts: top.rows.map((raw) => {
      const row = raw as Record<string, unknown>;
      return {
        title: str(row.title),
        quota: num(row.quota),
        sold: num(row.sold),
      };
    }),
    recentReservations: recent.slice(0, 5),
  };
}
