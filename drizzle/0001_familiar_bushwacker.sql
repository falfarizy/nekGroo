DROP INDEX "booking_jadwal_slot_unique";--> statement-breakpoint
ALTER TABLE "booking" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "booking" ALTER COLUMN "status" SET DEFAULT 'scheduled'::text;--> statement-breakpoint
DROP TYPE "public"."status_booking_type";--> statement-breakpoint
CREATE TYPE "public"."status_booking_type" AS ENUM('pending', 'scheduled', 'canceled');--> statement-breakpoint
ALTER TABLE "booking" ALTER COLUMN "status" SET DEFAULT 'pending'::"public"."status_booking_type";--> statement-breakpoint
ALTER TABLE "booking" ALTER COLUMN "status" SET DATA TYPE "public"."status_booking_type" USING "status"::"public"."status_booking_type";--> statement-breakpoint
CREATE UNIQUE INDEX "booking_jadwal_slot_unique" ON "booking" USING btree ("jadwal","slot") WHERE "booking"."status" in ('pending', 'scheduled');--> statement-breakpoint
ALTER TABLE "pembayaran" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "pembayaran" ALTER COLUMN "status" SET DEFAULT 'unpaid'::text;--> statement-breakpoint
DROP TYPE "public"."status_pembayaran_type";--> statement-breakpoint
CREATE TYPE "public"."status_pembayaran_type" AS ENUM('unpaid', 'waiting_verification', 'Paid', 'rejected');--> statement-breakpoint
ALTER TABLE "pembayaran" ALTER COLUMN "status" SET DEFAULT 'unpaid'::"public"."status_pembayaran_type";--> statement-breakpoint
ALTER TABLE "pembayaran" ALTER COLUMN "status" SET DATA TYPE "public"."status_pembayaran_type" USING "status"::"public"."status_pembayaran_type";
