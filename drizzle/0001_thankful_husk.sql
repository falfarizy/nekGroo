ALTER TYPE "public"."status_booking_type" ADD VALUE 'expired';--> statement-breakpoint
DROP INDEX "booking_jadwal_slot_unique";--> statement-breakpoint
ALTER TABLE "detail_voucher" ADD COLUMN "idbooking" integer;--> statement-breakpoint
ALTER TABLE "pembayaran" ADD COLUMN "batas_pembayaran" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "detail_voucher" ADD CONSTRAINT "detail_voucher_idbooking_booking_idbooking_fk" FOREIGN KEY ("idbooking") REFERENCES "public"."booking"("idbooking") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "booking_jadwal_slot_unique" ON "booking" USING btree ("jadwal","slot") WHERE "booking"."status" = 'scheduled';