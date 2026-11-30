CREATE TYPE "public"."jenis_grooming_type" AS ENUM('daily', 'kutu', 'jamur', 'full');--> statement-breakpoint
CREATE TYPE "public"."jenis_pengajuan_type" AS ENUM('pembatalan', 'reschedule');--> statement-breakpoint
CREATE TYPE "public"."kategori_kucing_type" AS ENUM('kitten', 'adult');--> statement-breakpoint
CREATE TYPE "public"."kategori_umur_type" AS ENUM('Kitten', 'Adult');--> statement-breakpoint
CREATE TYPE "public"."metode_pembayaran_type" AS ENUM('QRIS', 'COD');--> statement-breakpoint
CREATE TYPE "public"."permission_type" AS ENUM('All', 'scheduling', 'book', 'payment');--> statement-breakpoint
CREATE TYPE "public"."role_type" AS ENUM('admin', 'staff');--> statement-breakpoint
CREATE TYPE "public"."status_booking_type" AS ENUM('scheduled', 'canceled');--> statement-breakpoint
CREATE TYPE "public"."status_pembayaran_type" AS ENUM('Paid', 'unpaid');--> statement-breakpoint
CREATE TYPE "public"."status_pengajuan_type" AS ENUM('pending', 'disetujui', 'ditolak');--> statement-breakpoint
CREATE TYPE "public"."status_voucher_type" AS ENUM('used', 'unused');--> statement-breakpoint
CREATE TYPE "public"."tipe_diskon_type" AS ENUM('persen', 'nominal');--> statement-breakpoint
CREATE TABLE "admins" (
	"idadmins" serial PRIMARY KEY NOT NULL,
	"nama" varchar(150) NOT NULL,
	"email" varchar(150) NOT NULL,
	"password" varchar(255) NOT NULL,
	"idroles" integer NOT NULL,
	CONSTRAINT "admins_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "barang_jastip" (
	"idbarangjastip" serial PRIMARY KEY NOT NULL,
	"kode" varchar(50) NOT NULL,
	"nama_barang" varchar(150) NOT NULL,
	"harga" numeric(10, 2) NOT NULL,
	"stok" integer NOT NULL,
	"gambar" text,
	CONSTRAINT "barang_jastip_kode_unique" UNIQUE("kode"),
	CONSTRAINT "barang_jastip_stok_check" CHECK ("barang_jastip"."stok" >= 0)
);
--> statement-breakpoint
CREATE TABLE "booking" (
	"idbooking" serial PRIMARY KEY NOT NULL,
	"idpelanggan" integer NOT NULL,
	"jadwal" date NOT NULL,
	"slot" smallint NOT NULL,
	"status" "status_booking_type" DEFAULT 'scheduled' NOT NULL,
	"is_reschedule" boolean DEFAULT false,
	"alasan_reschedule" varchar(255),
	CONSTRAINT "booking_slot_check" CHECK ("booking"."slot" between 1 and 6)
);
--> statement-breakpoint
CREATE TABLE "detail_booking" (
	"iddetailbooking" serial PRIMARY KEY NOT NULL,
	"idbooking" integer NOT NULL,
	"idgrooming" integer NOT NULL,
	"idkucing" integer NOT NULL,
	"kategori_umur" "kategori_umur_type" NOT NULL,
	"harga_layanan" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detail_jastip" (
	"iddetailjastip" serial PRIMARY KEY NOT NULL,
	"idjastip" integer NOT NULL,
	"idbarangjastip" integer NOT NULL,
	"jumlah" integer NOT NULL,
	"subtotal" numeric(10, 2) NOT NULL,
	CONSTRAINT "detail_jastip_jumlah_check" CHECK ("detail_jastip"."jumlah" > 0)
);
--> statement-breakpoint
CREATE TABLE "detail_voucher" (
	"iddetailvoucher" serial PRIMARY KEY NOT NULL,
	"idvoucher" integer NOT NULL,
	"idpelanggan" integer NOT NULL,
	"tanggal_digunakan" timestamp,
	"keterangan" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "grooming" (
	"idgrooming" serial PRIMARY KEY NOT NULL,
	"jenis" "jenis_grooming_type" NOT NULL,
	"kategori" "kategori_kucing_type" NOT NULL,
	"harga" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jastip" (
	"idjastip" serial PRIMARY KEY NOT NULL,
	"idpelanggan" integer NOT NULL,
	"total_harga" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "kucing" (
	"idkucing" serial PRIMARY KEY NOT NULL,
	"nama" varchar(100) NOT NULL,
	"ras" varchar(100),
	"kategori" "kategori_kucing_type" NOT NULL,
	"jenis_kelamin" varchar(20),
	"hitungkunjungan" integer DEFAULT 0,
	"idpelanggan" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pelanggan" (
	"idpelanggan" serial PRIMARY KEY NOT NULL,
	"nama" varchar(150) NOT NULL,
	"email" varchar(150),
	"phone" varchar(20) NOT NULL,
	"alamat" text NOT NULL,
	CONSTRAINT "pelanggan_email_unique" UNIQUE("email"),
	CONSTRAINT "pelanggan_phone_unique" UNIQUE("phone")
);
--> statement-breakpoint
CREATE TABLE "pembayaran" (
	"idpembayaran" serial PRIMARY KEY NOT NULL,
	"idbooking" integer NOT NULL,
	"idjastip" integer,
	"total_harga" numeric(10, 2) NOT NULL,
	"jumlah_diskon" numeric(10, 2) DEFAULT 0,
	"harga_setelah_diskon" numeric(10, 2) NOT NULL,
	"metode_pembayaran" "metode_pembayaran_type" NOT NULL,
	"status" "status_pembayaran_type" DEFAULT 'unpaid' NOT NULL,
	"waktu_pembayaran" timestamp
);
--> statement-breakpoint
CREATE TABLE "pengajuan_booking" (
	"idpengajuan" serial PRIMARY KEY NOT NULL,
	"idbooking" integer NOT NULL,
	"jenis_pengajuan" "jenis_pengajuan_type" NOT NULL,
	"tanggal_reschedule" date,
	"alasan" text NOT NULL,
	"status" "status_pengajuan_type" DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "penutupan_toko" (
	"idpenutupan" serial PRIMARY KEY NOT NULL,
	"mulai" timestamp with time zone NOT NULL,
	"selesai" timestamp with time zone NOT NULL,
	"alasan" text NOT NULL,
	"aktif" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"idroles" serial PRIMARY KEY NOT NULL,
	"roles" "role_type" NOT NULL,
	"permission" "permission_type" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "voucher" (
	"idvoucher" serial PRIMARY KEY NOT NULL,
	"idkucing" integer,
	"kode_voucher" varchar(50) NOT NULL,
	"status" "status_voucher_type" DEFAULT 'unused' NOT NULL,
	"tipe_diskon" "tipe_diskon_type" NOT NULL,
	"nilai_diskon" numeric(10, 2) DEFAULT 0 NOT NULL,
	CONSTRAINT "voucher_kode_voucher_unique" UNIQUE("kode_voucher")
);
--> statement-breakpoint
ALTER TABLE "admins" ADD CONSTRAINT "admins_idroles_roles_idroles_fk" FOREIGN KEY ("idroles") REFERENCES "public"."roles"("idroles") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "booking" ADD CONSTRAINT "booking_idpelanggan_pelanggan_idpelanggan_fk" FOREIGN KEY ("idpelanggan") REFERENCES "public"."pelanggan"("idpelanggan") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "detail_booking" ADD CONSTRAINT "detail_booking_idbooking_booking_idbooking_fk" FOREIGN KEY ("idbooking") REFERENCES "public"."booking"("idbooking") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "detail_booking" ADD CONSTRAINT "detail_booking_idgrooming_grooming_idgrooming_fk" FOREIGN KEY ("idgrooming") REFERENCES "public"."grooming"("idgrooming") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "detail_booking" ADD CONSTRAINT "detail_booking_idkucing_kucing_idkucing_fk" FOREIGN KEY ("idkucing") REFERENCES "public"."kucing"("idkucing") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "detail_jastip" ADD CONSTRAINT "detail_jastip_idjastip_jastip_idjastip_fk" FOREIGN KEY ("idjastip") REFERENCES "public"."jastip"("idjastip") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "detail_jastip" ADD CONSTRAINT "detail_jastip_idbarangjastip_barang_jastip_idbarangjastip_fk" FOREIGN KEY ("idbarangjastip") REFERENCES "public"."barang_jastip"("idbarangjastip") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "detail_voucher" ADD CONSTRAINT "detail_voucher_idvoucher_voucher_idvoucher_fk" FOREIGN KEY ("idvoucher") REFERENCES "public"."voucher"("idvoucher") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "detail_voucher" ADD CONSTRAINT "detail_voucher_idpelanggan_pelanggan_idpelanggan_fk" FOREIGN KEY ("idpelanggan") REFERENCES "public"."pelanggan"("idpelanggan") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "jastip" ADD CONSTRAINT "jastip_idpelanggan_pelanggan_idpelanggan_fk" FOREIGN KEY ("idpelanggan") REFERENCES "public"."pelanggan"("idpelanggan") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "kucing" ADD CONSTRAINT "kucing_idpelanggan_pelanggan_idpelanggan_fk" FOREIGN KEY ("idpelanggan") REFERENCES "public"."pelanggan"("idpelanggan") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_idbooking_booking_idbooking_fk" FOREIGN KEY ("idbooking") REFERENCES "public"."booking"("idbooking") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_idjastip_jastip_idjastip_fk" FOREIGN KEY ("idjastip") REFERENCES "public"."jastip"("idjastip") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "pengajuan_booking" ADD CONSTRAINT "pengajuan_booking_idbooking_booking_idbooking_fk" FOREIGN KEY ("idbooking") REFERENCES "public"."booking"("idbooking") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "voucher" ADD CONSTRAINT "voucher_idkucing_kucing_idkucing_fk" FOREIGN KEY ("idkucing") REFERENCES "public"."kucing"("idkucing") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "booking_jadwal_slot_unique" ON "booking" USING btree ("jadwal","slot");--> statement-breakpoint
CREATE UNIQUE INDEX "grooming_jenis_kategori_unique" ON "grooming" USING btree ("jenis","kategori");