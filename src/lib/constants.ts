export const SERVICE_FEE = 110_000;
export const MAX_TICKETS_PER_ORDER = 4;
export const BOOKING_CODE_PREFIX = "CNC";
export const SESSION_COOKIE = "concertly_admin";

export const PAYMENT_METHODS = {
  va: "Virtual Account",
  qris: "QRIS / E-Wallet",
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHODS;

export const CONCERT_STATUSES = ["active", "inactive"] as const;
export type ConcertStatus = (typeof CONCERT_STATUSES)[number];

export const RESERVATION_STATUSES = [
  "pending",
  "paid",
  "cancelled",
  "completed",
] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];
