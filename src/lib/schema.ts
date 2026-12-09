import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull().default("admin"),
  passwordHash: text("password_hash").notNull(),
  createdAt: text("created_at").notNull(),
});

export const concerts = sqliteTable("concerts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  genre: text("genre").notNull(),
  description: text("description").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  doorsOpen: text("doors_open").notNull(),
  venue: text("venue").notNull(),
  city: text("city").notNull(),
  imageUrl: text("image_url").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: text("created_at").notNull(),
});

export const ticketCategories = sqliteTable("ticket_categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  concertId: integer("concert_id")
    .notNull()
    .references(() => concerts.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  price: integer("price").notNull(),
  quota: integer("quota").notNull(),
  sold: integer("sold").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const reservations = sqliteTable("reservations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bookingCode: text("booking_code").notNull().unique(),
  concertId: integer("concert_id")
    .notNull()
    .references(() => concerts.id, { onDelete: "cascade" }),
  customerName: text("customer_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  identityNumber: text("identity_number").notNull(),
  paymentMethod: text("payment_method").notNull(),
  subtotal: integer("subtotal").notNull(),
  serviceFee: integer("service_fee").notNull(),
  total: integer("total").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(),
});

export const reservationItems = sqliteTable("reservation_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reservationId: integer("reservation_id")
    .notNull()
    .references(() => reservations.id, { onDelete: "cascade" }),
  categoryId: integer("category_id").notNull(),
  categoryName: text("category_name").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
});

export type Concert = typeof concerts.$inferSelect;
export type TicketCategory = typeof ticketCategories.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type ReservationItem = typeof reservationItems.$inferSelect;
export type Admin = typeof admins.$inferSelect;
