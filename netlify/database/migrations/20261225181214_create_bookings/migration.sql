CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"booking_code" text NOT NULL UNIQUE,
	"customer_id" text,
	"customer_email" text,
	"customer_name" text NOT NULL,
	"phone" text NOT NULL,
	"address" text NOT NULL,
	"furniture_type" text NOT NULL,
	"details" text DEFAULT '' NOT NULL,
	"preferred_visit_date" date,
	"status" text DEFAULT 'New enquiry' NOT NULL,
	"estimate" numeric(12,2),
	"advance_amount" numeric(12,2),
	"admin_note" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "bookings_customer_id_idx" ON "bookings" ("customer_id");--> statement-breakpoint
CREATE INDEX "bookings_created_at_idx" ON "bookings" ("created_at");