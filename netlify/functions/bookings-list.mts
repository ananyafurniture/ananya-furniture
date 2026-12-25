import type { Config } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { desc, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { bookings } from "../../db/schema.js";
import { isAdmin } from "../lib/auth.js";
import { json } from "../lib/http.js";

export default async () => {
  const user = await getUser();
  if (!user) return json({ error: "Please login first." }, 401);

  if (isAdmin(user)) {
    const rows = await db.select().from(bookings).orderBy(desc(bookings.createdAt));
    return json({ admin: true, bookings: rows });
  }

  const rows = await db
    .select()
    .from(bookings)
    .where(eq(bookings.customerId, user.id))
    .orderBy(desc(bookings.createdAt));
  // Admin notes are internal and never sent to customers.
  return json({ admin: false, bookings: rows.map(({ adminNote, ...booking }) => booking) });
};

export const config: Config = { path: "/api/bookings", method: "GET" };
