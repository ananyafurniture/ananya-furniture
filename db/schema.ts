import { date, index, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const bookings = pgTable(
  "bookings",
  {
    id: uuid().primaryKey().defaultRandom(),
    bookingCode: text("booking_code").notNull().unique(),
    // Netlify Identity user id. Null when the visitor booked without logging in.
    customerId: text("customer_id"),
    customerEmail: text("customer_email"),
    customerName: text("customer_name").notNull(),
    phone: text().notNull(),
    address: text().notNull(),
    furnitureType: text("furniture_type").notNull(),
    details: text().notNull().default(""),
    preferredVisitDate: date("preferred_visit_date"),
    status: text().notNull().default("New enquiry"),
    estimate: numeric({ precision: 12, scale: 2 }),
    advanceAmount: numeric("advance_amount", { precision: 12, scale: 2 }),
    adminNote: text("admin_note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("bookings_customer_id_idx").on(table.customerId),
    index("bookings_created_at_idx").on(table.createdAt),
  ],
);
