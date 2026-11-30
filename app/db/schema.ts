// import { pgTable, PgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  integer,
  numeric,
  pgEnum,
  pgTable,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// ENUM
// ---------------------------------------------------------------------------

export const roleType = pgEnum("role_type", ["admin", "staff"]);

export const permissionType = pgEnum("permission_type", [
  "All",
  "scheduling",
  "book",
  "payment",
]);

export const kategoriKucingType = pgEnum("kategori_kucing_type", [
  "kitten",
  "adult",
]);

export const kategoriUmurType = pgEnum("kategori_umur_type", [
  "Kitten",
  "Adult",
]);

export const jenisGroomingType = pgEnum("jenis_grooming_type", [
  "daily",
  "kutu",
  "jamur",
  "full",
]);

export const statusBookingType = pgEnum("status_booking_type", [
  "scheduled",
  "canceled",
  "expired",
]);

export const jenisPengajuanType = pgEnum("jenis_pengajuan_type", [
  "pembatalan",
  "reschedule",
]);

export const statusPengajuanType = pgEnum("status_pengajuan_type", [
  "pending",
  "disetujui",
  "ditolak",
]);

export const statusVoucherType = pgEnum("status_voucher_type", [
  "used",
  "unused",
]);

// ENUM baru untuk aturan diskon voucher.
export const tipeDiskonType = pgEnum("tipe_diskon_type", [
  "persen",
  "nominal",
]);

export const metodePembayaranType = pgEnum("metode_pembayaran_type", [
  "QRIS",
  "COD",
]);

export const statusPembayaranType = pgEnum("status_pembayaran_type", [
  "Paid",
  "unpaid",
]);

// ---------------------------------------------------------------------------
// 1. Roles
// ---------------------------------------------------------------------------

export const roles = pgTable("roles", {
  idRoles: serial("idroles").primaryKey(),
  roles: roleType("roles").notNull(),
  permission: permissionType("permission").notNull(),
});

// ---------------------------------------------------------------------------
// 2. Admins
// ---------------------------------------------------------------------------

export const admins = pgTable("admins", {
  idAdmins: serial("idadmins").primaryKey(),
  nama: varchar("nama", { length: 150 }).notNull(),
  email: varchar("email", { length: 150 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  idRoles: integer("idroles")
    .notNull()
    .references(() => roles.idRoles, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),
});

// ---------------------------------------------------------------------------
// 3. Pelanggan
// ---------------------------------------------------------------------------

export const pelanggan = pgTable("pelanggan", {
  idPelanggan: serial("idpelanggan").primaryKey(),
  nama: varchar("nama", { length: 150 }).notNull(),

  // Perubahan: nullable, tetap unique.
  // Di Postgres, beberapa NULL diperbolehkan pada kolom UNIQUE.
  email: varchar("email", { length: 150 }).unique(),

  // Kolom baru: dipakai sebagai identitas utama customer.
  phone: varchar("phone", { length: 20 }).notNull().unique(),

  alamat: text("alamat").notNull(),
});

// ---------------------------------------------------------------------------
// 4. Kucing
// ---------------------------------------------------------------------------

export const kucing = pgTable("kucing", {
  idKucing: serial("idkucing").primaryKey(),
  nama: varchar("nama", { length: 100 }).notNull(),
  ras: varchar("ras", { length: 100 }),

  // Diisi dari CatForm.age: "Kitten" -> "kitten", "Adult" -> "adult".
  kategori: kategoriKucingType("kategori").notNull(),

  // Kolom baru dari CatForm.gender.
  jenisKelamin: varchar("jenis_kelamin", { length: 20 }),

  hitungKunjungan: integer("hitungkunjungan").default(0),

  idPelanggan: integer("idpelanggan")
    .notNull()
    .references(() => pelanggan.idPelanggan, {
      onUpdate: "cascade",
      onDelete: "cascade",
    }),
});

// ---------------------------------------------------------------------------
// 5. Grooming
// ---------------------------------------------------------------------------

export const grooming = pgTable(
  "grooming",
  {
    idGrooming: serial("idgrooming").primaryKey(),

    // Frontend "lengkap" dipetakan ke enum "full".
    jenis: jenisGroomingType("jenis").notNull(),

    kategori: kategoriKucingType("kategori").notNull(),

    // Perubahan: harga_grooming_type enum dihapus, jadi angka rupiah.
    harga: numeric("harga", {
      precision: 10,
      scale: 2,
      mode: "number",
    }).notNull(),
  },
  (t) => [
    uniqueIndex("grooming_jenis_kategori_unique").on(t.jenis, t.kategori),
  ],
);

// ---------------------------------------------------------------------------
// 6. Booking
// ---------------------------------------------------------------------------

export const booking = pgTable(
  "booking",
  {
    idBooking: serial("idbooking").primaryKey(),

    idPelanggan: integer("idpelanggan")
      .notNull()
      .references(() => pelanggan.idPelanggan, {
        onUpdate: "cascade",
        onDelete: "restrict",
      }),

    jadwal: date("jadwal", { mode: "string" }).notNull(),

    // Kolom baru untuk kuota 6 slot/hari.
    slot: smallint("slot").notNull(),

    status: statusBookingType("status").notNull().default("scheduled"),
    isReschedule: boolean("is_reschedule").default(false),
    alasanReschedule: varchar("alasan_reschedule", { length: 255 }),
  },
  (t) => [
    // Slot hanya di-unique untuk booking aktif. Booking canceled/expired
    // membebaskan slot tanpa perlu menghapus riwayat.
    uniqueIndex("booking_jadwal_slot_unique")
      .on(t.jadwal, t.slot)
      .where(sql`${t.status} = 'scheduled'`),
    check("booking_slot_check", sql`${t.slot} between 1 and 6`),
  ],
);

// ---------------------------------------------------------------------------
// 7. Detail Booking
// ---------------------------------------------------------------------------

export const detailBooking = pgTable("detail_booking", {
  idDetailBooking: serial("iddetailbooking").primaryKey(),

  idBooking: integer("idbooking")
    .notNull()
    .references(() => booking.idBooking, {
      onUpdate: "cascade",
      onDelete: "cascade",
    }),

  idGrooming: integer("idgrooming")
    .notNull()
    .references(() => grooming.idGrooming, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),

  idKucing: integer("idkucing")
    .notNull()
    .references(() => kucing.idKucing, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),

  kategoriUmur: kategoriUmurType("kategori_umur").notNull(),

  // Harga dihitung server dari grooming.harga, bukan dari client.
  hargaLayanan: numeric("harga_layanan", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),
});

// ---------------------------------------------------------------------------
// 8. Pengajuan Booking
// ---------------------------------------------------------------------------

export const pengajuanBooking = pgTable("pengajuan_booking", {
  idPengajuan: serial("idpengajuan").primaryKey(),

  idBooking: integer("idbooking")
    .notNull()
    .references(() => booking.idBooking, {
      onUpdate: "cascade",
      onDelete: "cascade",
    }),

  jenisPengajuan: jenisPengajuanType("jenis_pengajuan").notNull(),

  tanggalReschedule: date("tanggal_reschedule", { mode: "string" }),

  alasan: text("alasan").notNull(),

  status: statusPengajuanType("status").notNull().default("pending"),
});

// ---------------------------------------------------------------------------
// 9. Barang Jastip
// ---------------------------------------------------------------------------

export const barangJastip = pgTable(
  "barang_jastip",
  {
    idBarangJastip: serial("idbarangjastip").primaryKey(),

    // Kolom baru: slug frontend, mis. "makanan-premium".
    kode: varchar("kode", { length: 50 }).notNull().unique(),

    namaBarang: varchar("nama_barang", { length: 150 }).notNull(),

    harga: numeric("harga", {
      precision: 10,
      scale: 2,
      mode: "number",
    }).notNull(),

    stok: integer("stok").notNull(),

    // Kolom baru: path gambar dari DAFTAR_BARANG.
    gambar: text("gambar"),
  },
  (t) => [check("barang_jastip_stok_check", sql`${t.stok} >= 0`)],
);

// ---------------------------------------------------------------------------
// 10. Jastip
// ---------------------------------------------------------------------------

export const jastip = pgTable("jastip", {
  idJastip: serial("idjastip").primaryKey(),

  idPelanggan: integer("idpelanggan")
    .notNull()
    .references(() => pelanggan.idPelanggan, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),

  totalHarga: numeric("total_harga", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),
});

// ---------------------------------------------------------------------------
// 11. Detail Jastip
// ---------------------------------------------------------------------------

export const detailJastip = pgTable(
  "detail_jastip",
  {
    idDetailJastip: serial("iddetailjastip").primaryKey(),

    idJastip: integer("idjastip")
      .notNull()
      .references(() => jastip.idJastip, {
        onUpdate: "cascade",
        onDelete: "cascade",
      }),

    idBarangJastip: integer("idbarangjastip")
      .notNull()
      .references(() => barangJastip.idBarangJastip, {
        onUpdate: "cascade",
        onDelete: "restrict",
      }),

    jumlah: integer("jumlah").notNull(),

    subtotal: numeric("subtotal", {
      precision: 10,
      scale: 2,
      mode: "number",
    }).notNull(),
  },
  (t) => [check("detail_jastip_jumlah_check", sql`${t.jumlah} > 0`)],
);

// ---------------------------------------------------------------------------
// 12. Voucher
// ---------------------------------------------------------------------------

export const voucher = pgTable("voucher", {
  idVoucher: serial("idvoucher").primaryKey(),

  idKucing: integer("idkucing").references(() => kucing.idKucing, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),

  kodeVoucher: varchar("kode_voucher", { length: 50 }).notNull().unique(),

  status: statusVoucherType("status").notNull().default("unused"),

  // Kolom baru: aturan diskon disimpan di DB.
  tipeDiskon: tipeDiskonType("tipe_diskon").notNull(),

  nilaiDiskon: numeric("nilai_diskon", {
    precision: 10,
    scale: 2,
    mode: "number",
  })
    .notNull()
    .default(0),
});

// ---------------------------------------------------------------------------
// 13. Detail Voucher
// ---------------------------------------------------------------------------

export const detailVoucher = pgTable("detail_voucher", {
  idDetailVoucher: serial("iddetailvoucher").primaryKey(),

  idVoucher: integer("idvoucher")
    .notNull()
    .references(() => voucher.idVoucher, {
      onUpdate: "cascade",
      onDelete: "cascade",
    }),

  // Dipakai saat cleanup: tautan ini menentukan voucher mana yang harus
  // dikembalikan ke status "unused" ketika booking kedaluwarsa.
  idBooking: integer("idbooking").references(() => booking.idBooking, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),

  idPelanggan: integer("idpelanggan")
    .notNull()
    .references(() => pelanggan.idPelanggan, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),

  tanggalDigunakan: timestamp("tanggal_digunakan"),

  keterangan: varchar("keterangan", { length: 255 }),
});

// ---------------------------------------------------------------------------
// 14. Pembayaran
// ---------------------------------------------------------------------------

export const pembayaran = pgTable("pembayaran", {
  idPembayaran: serial("idpembayaran").primaryKey(),

  idBooking: integer("idbooking")
    .notNull()
    .references(() => booking.idBooking, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),

  // Kolom baru: satu pembayaran bisa menagit booking + jastip.
  idJastip: integer("idjastip").references(() => jastip.idJastip, {
    onUpdate: "cascade",
    onDelete: "restrict",
  }),

  // grooming + jastip sebelum diskon.
  totalHarga: numeric("total_harga", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),

  jumlahDiskon: numeric("jumlah_diskon", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).default(0),

  hargaSetelahDiskon: numeric("harga_setelah_diskon", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),

  metodePembayaran: metodePembayaranType("metode_pembayaran").notNull(),

  status: statusPembayaranType("status").notNull().default("unpaid"),

  waktuPembayaran: timestamp("waktu_pembayaran"),

  // Batas lunas. Null untuk data lama supaya tidak ikut ter-cleanup.
  batasPembayaran: timestamp("batas_pembayaran", { withTimezone: true }),
});

//penutupan toko
export const penutupanToko = pgTable("penutupan_toko", {
  idPenutupan: serial("idpenutupan").primaryKey(),

  mulai: timestamp("mulai", { withTimezone: true }).notNull(),

  selesai: timestamp("selesai", { withTimezone: true }).notNull(),

  alasan: text("alasan").notNull(),

  aktif: boolean("aktif").notNull().default(true)
})

// ---------------------------------------------------------------------------
// Tipe turunan untuk dipakai service
// ---------------------------------------------------------------------------

export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;

export type Pelanggan = typeof pelanggan.$inferSelect;
export type NewPelanggan = typeof pelanggan.$inferInsert;

export type Kucing = typeof kucing.$inferSelect;
export type NewKucing = typeof kucing.$inferInsert;

export type Grooming = typeof grooming.$inferSelect;

export type Booking = typeof booking.$inferSelect;
export type NewBooking = typeof booking.$inferInsert;

export type DetailBooking = typeof detailBooking.$inferSelect;
export type NewDetailBooking = typeof detailBooking.$inferInsert;

export type BarangJastip = typeof barangJastip.$inferSelect;

export type Jastip = typeof jastip.$inferSelect;
export type NewJastip = typeof jastip.$inferInsert;

export type DetailJastip = typeof detailJastip.$inferSelect;
export type NewDetailJastip = typeof detailJastip.$inferInsert;

export type Voucher = typeof voucher.$inferSelect;

export type Pembayaran = typeof pembayaran.$inferSelect;
export type NewPembayaran = typeof pembayaran.$inferInsert;