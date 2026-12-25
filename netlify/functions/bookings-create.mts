import { randomBytes } from "node:crypto";
import type { Config } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { db } from "../../db/index.js";
import { bookings } from "../../db/schema.js";
import { json, readJson, text } from "../lib/http.js";

// Example: AF-261225-7F3A9C
function newBookingCode(): string {
  const day = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  return `AF-${day}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export default async (req: Request) => {
  const body = await readJson(req);
  // "website" is a hidden field that only automated form fillers complete.
  if (!body || body.website) return json({ error: "Invalid booking request." }, 400);

  const customerName = text(body.customerName, 80);
  const phone = text(body.phone, 20);
  const address = text(body.address, 300);
  const furnitureType = text(body.furnitureType, 100);
  const details = text(body.details, 1000);
  const visitDate = text(body.preferredVisitDate, 10);

  if (!customerName || !address || !furnitureType) {
    return json({ error: "Please fill in your name, address and furniture type." }, 400);
  }
  if (!/^[0-9+() -]{10,15}$/.test(phone) || phone.replace(/\D/g, "").length < 10) {
    return json({ error: "Please enter a valid mobile number." }, 400);
  }
  if (visitDate && !isRealDate(visitDate)) {
    return json({ error: "Please choose a valid visit date." }, 400);
  }

  const user = await getUser();
  const [saved] = await db
    .insert(bookings)
    .values({
      bookingCode: newBookingCode(),
      customerId: user?.id ?? null,
      customerEmail: user?.email ?? null,
      customerName,
      phone,
      address,
      furnitureType,
      details,
      preferredVisitDate: visitDate || null,
    })
    .returning({ bookingCode: bookings.bookingCode });

  return json({ bookingCode: saved.bookingCode, linkedToAccount: Boolean(user) }, 201);
};

export const config: Config = {
  path: "/api/bookings",
  method: "POST",
  rateLimit: { windowSize: 60, windowLimit: 10, aggregateBy: ["ip", "domain"] },
};
