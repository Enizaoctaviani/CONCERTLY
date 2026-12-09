import "server-only";

import type { Client } from "@libsql/client";

import { SERVICE_FEE } from "./constants";
import { hashPassword } from "./password";

type SeedCategory = {
  name: string;
  description: string;
  price: number;
  quota: number;
  sold: number;
};

type SeedConcert = {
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
  categories: SeedCategory[];
};

const SEED_CONCERTS: SeedConcert[] = [
  {
    slug: "neon-horizon-world-tour",
    title: "Neon Horizon World Tour",
    artist: "Raisa & Synthetix",
    genre: "Pop & Elektronik",
    description:
      "Raisa & Synthetix menghadirkan konser tunggal berskala stadion dengan tata panggung 360 derajat, tata suara Dolby Atmos Live, dan pertunjukan laser imersif berdurasi 150 menit.",
    date: "2026-08-14",
    time: "19:30",
    doorsOpen: "17:30",
    venue: "Stadion Utama GBK",
    city: "Jakarta",
    imageUrl: "/images/concert_neon_horizon.jpg",
    categories: [
      {
        name: "VIP Soundcheck Package",
        description:
          "Area terdepan + akses soundcheck eksklusif & lanyard resmi.",
        price: 3_250_000,
        quota: 50,
        sold: 36,
      },
      {
        name: "Festival A (Standing)",
        description:
          "Area berdiri dekat panggung utama dengan jalur masuk prioritas.",
        price: 1_850_000,
        quota: 400,
        sold: 268,
      },
      {
        name: "CAT 1 (Tribun Bawah)",
        description: "Kursi bernomor menghadap langsung ke panggung utama.",
        price: 1_350_000,
        quota: 600,
        sold: 322,
      },
      {
        name: "CAT 2 (Tribun Atas)",
        description:
          "Kursi bernomor dengan pandangan menyeluruh ke seluruh arena.",
        price: 850_000,
        quota: 800,
        sold: 374,
      },
    ],
  },
  {
    slug: "midnight-echo-live",
    title: "Midnight Echo Live",
    artist: "The Velvet Waves",
    genre: "Indie Rock",
    description:
      "Malam penuh distorsi hangat bersama The Velvet Waves. Setiap tiket Festival A mendapat akses ke panggung kedua dan merchandise booth eksklusif.",
    date: "2026-08-28",
    time: "20:00",
    doorsOpen: "18:30",
    venue: "ICE BSD",
    city: "Tangerang (BSD)",
    imageUrl: "/images/concert_midnight_echo.jpg",
    categories: [
      {
        name: "VIP Seated",
        description: "Kursi premium di sayap panggung dengan akses lounge.",
        price: 1_500_000,
        quota: 40,
        sold: 39,
      },
      {
        name: "CAT 1 (Tribun)",
        description: "Tribun bernomor dengan pandangan langsung ke panggung.",
        price: 950_000,
        quota: 300,
        sold: 260,
      },
      {
        name: "Festival (Standing)",
        description: "Area berdiri di depan panggung utama.",
        price: 650_000,
        quota: 500,
        sold: 361,
      },
    ],
  },
  {
    slug: "aurora-music-festival-2026",
    title: "Aurora Music Festival 2026",
    artist: "18 Artis Internasional",
    genre: "Festival",
    description:
      "Tiga hari, empat panggung, dan 18 penampil internasional di GWK Cultural Park. Festival Pass mencakup akses seluruh panggung dan area camping.",
    date: "2026-09-12",
    time: "15:00",
    doorsOpen: "13:00",
    venue: "GWK Cultural Park",
    city: "Bali",
    imageUrl: "/images/concert_aurora_fest.jpg",
    categories: [
      {
        name: "Festival Pass (3 Day)",
        description: "Akses penuh tiga hari ke seluruh panggung festival.",
        price: 1_250_000,
        quota: 500,
        sold: 335,
      },
      {
        name: "VIP Festival Pass",
        description: "Festival pass + area VIP, lounge, dan jalur masuk cepat.",
        price: 2_750_000,
        quota: 100,
        sold: 62,
      },
      {
        name: "Daily Pass",
        description: "Tiket masuk satu hari pilihan.",
        price: 550_000,
        quota: 400,
        sold: 180,
      },
    ],
  },
  {
    slug: "velvet-jazz-and-soul-night",
    title: "Velvet Jazz & Soul Night",
    artist: "Andien & Orchestra",
    genre: "Jazz & Soul",
    description:
      "Malam intim bersama Andien dan orkestra kamera lengkap. Nikmati aransemen jazz dari repertoire andalan dalam tata akustik Ciputra Artpreneur.",
    date: "2026-09-25",
    time: "19:30",
    doorsOpen: "18:00",
    venue: "Ciputra Artpreneur",
    city: "Jakarta",
    imageUrl: "/images/concert_velvet_jazz.jpg",
    categories: [
      {
        name: "VIP Seated",
        description: "Baris depan dengan jarak pandang terbaik dan welcome drink.",
        price: 1_450_000,
        quota: 60,
        sold: 30,
      },
      {
        name: "CAT 1",
        description: "Kursi bernomor di area utama teater.",
        price: 950_000,
        quota: 200,
        sold: 90,
      },
    ],
  },
  {
    slug: "cyber-pulse-arena",
    title: "Cyber Pulse Arena",
    artist: "DJ Kael & Vexx",
    genre: "EDM",
    description:
      "Arena dansa tepi laut dengan rig suara 360 derajat dan permainan visual neon. Line-up pendukung diumumkan mendekati hari-H.",
    date: "2026-10-10",
    time: "21:00",
    doorsOpen: "19:00",
    venue: "Beach City Ancol",
    city: "Jakarta",
    imageUrl: "/images/concert_cyber_pulse.jpg",
    categories: [
      {
        name: "VIP Deck",
        description: "Dek elevasi dengan bar khusus dan akses panggung samping.",
        price: 1_650_000,
        quota: 120,
        sold: 54,
      },
      {
        name: "Festival (Standing)",
        description: "Area dansa utama di depan panggung.",
        price: 750_000,
        quota: 600,
        sold: 210,
      },
    ],
  },
  {
    slug: "symphony-of-lights",
    title: "Symphony of Lights",
    artist: "Nadin & Ensemble",
    genre: "Pop Orkestra",
    description:
      "Pop orkestra dengan permainan cahaya sinkron dan paduan strings. Seluruh tiket telah terjual; nantikan pengumuman konser tambahan.",
    date: "2026-10-24",
    time: "19:00",
    doorsOpen: "17:30",
    venue: "Tennis Indoor Senayan",
    city: "Jakarta",
    imageUrl: "/images/hero_concert_stage.jpg",
    categories: [
      {
        name: "CAT 1",
        description: "Kursi bernomor di tribun utama.",
        price: 550_000,
        quota: 500,
        sold: 500,
      },
      {
        name: "VIP",
        description: "Kursi terdepan dengan akses soundcheck.",
        price: 1_100_000,
        quota: 100,
        sold: 100,
      },
      {
        name: "Festival",
        description: "Area berdiri di depan panggung utama.",
        price: 750_000,
        quota: 300,
        sold: 300,
      },
    ],
  },
];

type SeedReservation = {
  bookingCode: string;
  slug: string;
  customerName: string;
  email: string;
  phone: string;
  identityNumber: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
  items: { name: string; quantity: number }[];
};

const SEED_RESERVATIONS: SeedReservation[] = [
  {
    bookingCode: "CNC-849201",
    slug: "neon-horizon-world-tour",
    customerName: "Nadya Pratama",
    email: "nadya.pratama@email.id",
    phone: "+62 812-8840-2190",
    identityNumber: "3174085204960004",
    paymentMethod: "va",
    status: "paid",
    createdAt: "2026-12-08T10:15:00.000Z",
    items: [{ name: "Festival A (Standing)", quantity: 2 }],
  },
  {
    bookingCode: "CNC-849200",
    slug: "midnight-echo-live",
    customerName: "Dimas Bagaskara",
    email: "dimas.b@email.id",
    phone: "+62 813-2200-7781",
    identityNumber: "3174021106950002",
    paymentMethod: "qris",
    status: "pending",
    createdAt: "2026-12-08T09:40:00.000Z",
    items: [{ name: "CAT 1 (Tribun)", quantity: 2 }],
  },
  {
    bookingCode: "CNC-849199",
    slug: "neon-horizon-world-tour",
    customerName: "Siti Nurhaliza",
    email: "siti.n@email.id",
    phone: "+62 811-9988-2211",
    identityNumber: "3174099001960001",
    paymentMethod: "va",
    status: "paid",
    createdAt: "2026-12-08T08:20:00.000Z",
    items: [{ name: "VIP Soundcheck Package", quantity: 2 }],
  },
  {
    bookingCode: "CNC-849182",
    slug: "cyber-pulse-arena",
    customerName: "Kevin Sanjaya",
    email: "kevin.s@email.id",
    phone: "+62 815-3311-4400",
    identityNumber: "3174071111990003",
    paymentMethod: "qris",
    status: "cancelled",
    createdAt: "2026-12-07T14:05:00.000Z",
    items: [{ name: "Festival (Standing)", quantity: 1 }],
  },
  {
    bookingCode: "CNC-612098",
    slug: "velvet-jazz-and-soul-night",
    customerName: "Rani Kusuma",
    email: "rani.kusuma@email.id",
    phone: "+62 812-5566-7788",
    identityNumber: "3174055203920005",
    paymentMethod: "va",
    status: "completed",
    createdAt: "2026-11-30T11:30:00.000Z",
    items: [{ name: "VIP Seated", quantity: 2 }],
  },
];

export async function seedDatabase(client: Client): Promise<void> {
  await ensureAdmin(client);

  const existing = await client.execute(
    "SELECT COUNT(*) AS count FROM concerts",
  );
  if (Number(existing.rows[0]?.count ?? 0) > 0) return;

  const categoryIds = new Map<string, number>();
  const concertIds = new Map<string, number>();
  const categoryPrices = new Map<string, number>();
  const now = new Date().toISOString();

  for (const concert of SEED_CONCERTS) {
    const result = await client.execute({
      sql: `INSERT INTO concerts
        (slug, title, artist, genre, description, date, time, doors_open, venue, city, image_url, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
        RETURNING id`,
      args: [
        concert.slug,
        concert.title,
        concert.artist,
        concert.genre,
        concert.description,
        concert.date,
        concert.time,
        concert.doorsOpen,
        concert.venue,
        concert.city,
        concert.imageUrl,
        now,
      ],
    });
    const concertId = Number(result.rows[0].id);
    concertIds.set(concert.slug, concertId);

    let sortOrder = 0;
    for (const category of concert.categories) {
      const inserted = await client.execute({
        sql: `INSERT INTO ticket_categories
          (concert_id, name, description, price, quota, sold, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?)
          RETURNING id`,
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
      const categoryId = Number(inserted.rows[0].id);
      categoryIds.set(`${concert.slug}::${category.name}`, categoryId);
      categoryPrices.set(`${concert.slug}::${category.name}`, category.price);
      sortOrder += 1;
    }
  }

  for (const reservation of SEED_RESERVATIONS) {
    const concertId = concertIds.get(reservation.slug);
    if (!concertId) continue;

    let subtotal = 0;
    const items = reservation.items.map((item) => {
      const key = `${reservation.slug}::${item.name}`;
      const unitPrice = categoryPrices.get(key) ?? 0;
      subtotal += unitPrice * item.quantity;
      return {
        categoryId: categoryIds.get(key) ?? 0,
        categoryName: item.name,
        quantity: item.quantity,
        unitPrice,
      };
    });

    const total = subtotal + SERVICE_FEE;
    const inserted = await client.execute({
      sql: `INSERT INTO reservations
        (booking_code, concert_id, customer_name, email, phone, identity_number,
         payment_method, subtotal, service_fee, total, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING id`,
      args: [
        reservation.bookingCode,
        concertId,
        reservation.customerName,
        reservation.email,
        reservation.phone,
        reservation.identityNumber,
        reservation.paymentMethod,
        subtotal,
        SERVICE_FEE,
        total,
        reservation.status,
        reservation.createdAt,
      ],
    });
    const reservationId = Number(inserted.rows[0].id);

    for (const item of items) {
      await client.execute({
        sql: `INSERT INTO reservation_items
          (reservation_id, category_id, category_name, quantity, unit_price)
          VALUES (?, ?, ?, ?, ?)`,
        args: [
          reservationId,
          item.categoryId,
          item.categoryName,
          item.quantity,
          item.unitPrice,
        ],
      });
    }
  }
}

async function ensureAdmin(client: Client): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@concertly.id";
  const password = process.env.SEED_ADMIN_PASSWORD ?? "concertly123";
  const name = process.env.SEED_ADMIN_NAME ?? "Raka Wijaya";

  const existing = await client.execute({
    sql: "SELECT id FROM admins WHERE email = ? LIMIT 1",
    args: [email],
  });
  if (existing.rows.length > 0) return;

  await client.execute({
    sql: `INSERT INTO admins (email, name, role, password_hash, created_at)
      VALUES (?, ?, 'admin', ?, ?)`,
    args: [email, name, hashPassword(password), new Date().toISOString()],
  });
}
