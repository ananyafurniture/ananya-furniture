import type { Config, Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { bookings } from "../../db/schema.js";
import { isAdmin } from "../lib/auth.js";
import { json, readJson, text } from "../lib/http.js";

const STATUSES = [
  "New enquiry",
  "Visit scheduled",
  "Measurement completed",
  "Quotation sent",
  "Approved",
  "Work in progress",
  "Completed",
  "Cancelled",
];
const MAX_AMOUNT = 9_999_999_999;

// null clears the amount; undefined means the value is not acceptable.
function amount(value: unknown): number | null | undefined {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= MAX_AMOUNT ? parsed : undefined;
}

export default async (req: Request, context: Context) => {
  const user = await getUser();
  if (!user) return json({ error: "Please login first." }, 401);
  if (!isAdmin(user)) return json({ error: "Only an admin can update bookings." }, 403);

  const id = context.params.id ?? "";
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    return json({ error: "Booking not found." }, 404);
  }

  const body = await readJson(req);
  const status = text(body?.status, 40);
  const estimate = amount(body?.estimate);
  const advance = amount(body?.advanceAmount);
  if (!body || !STATUSES.includes(status)) return json({ error: "Please choose a valid status." }, 400);
  if (
    estimate === undefined ||
    advance === undefined ||
    (estimate !== null && advance !== null && advance > estimate)
  ) {
    return json({ error: "Please check the quotation and advance amount." }, 400);
  }

  const updated = await db
    .update(bookings)
    .set({
      status,
      estimate: estimate === null ? null : estimate.toFixed(2),
      advanceAmount: advance === null ? null : advance.toFixed(2),
      adminNote: text(body.adminNote, 2000),
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, id))
    .returning({ id: bookings.id });

  return updated.length ? json({ ok: true }) : json({ error: "Booking not found." }, 404);
};

export const config: Config = { path: "/api/bookings/:id", method: "PATCH" };
