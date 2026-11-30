
import { config } from "dotenv"
import { resolve } from "path"
import bcrypt from "bcryptjs"

config({ path: resolve(process.cwd(), ".env") })
config({ path: resolve(process.cwd(), ".env.local"), override: true })

import {
  roles,
  admins,
  pelanggan,
  kucing,
  grooming,
  booking,
  detailBooking,
  pengajuanBooking,
  barangJastip,
  jastip,
  detailJastip,
  voucher,
  detailVoucher,
  pembayaran,
} from "./schema"

// Menghasilkan tanggal YYYY-MM-DD berdasarkan tanggal sekarang.
function getDate(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

// Menghasilkan waktu penutupan toko.
function getDateTime(offset: number, hour: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  date.setHours(hour, 0, 0, 0)

  return date
}

async function seed() {
    const { db } = await import("./index")
  console.log("Memulai pengisian data NekGroo...")

  // --------------------------------------------------
  // 1. HAPUS DATA LAMA
  // --------------------------------------------------
  // Hanya gunakan untuk database development/testing.
  // Urutan penghapusan mengikuti relasi foreign key.

  console.log("Menghapus data lama...")

  await db.delete(pembayaran)
  await db.delete(detailVoucher)
  await db.delete(detailJastip)
  await db.delete(detailBooking)
  await db.delete(pengajuanBooking)
  await db.delete(voucher)
  await db.delete(jastip)
  await db.delete(booking)
  await db.delete(barangJastip)
  await db.delete(grooming)
  await db.delete(kucing)
  await db.delete(pelanggan)
  await db.delete(admins)
  await db.delete(roles)

  // --------------------------------------------------
  // 2. ROLES
  // --------------------------------------------------

  const insertedRoles = await db
    .insert(roles)
    .values([
      {
        roles: "admin",
        permission: "All",
      },
      {
        roles: "staff",
        permission: "scheduling",
      },
    ])
    .returning()

  const adminRole = insertedRoles.find(
    (item) => item.roles === "admin"
  )!

  const staffRole = insertedRoles.find(
    (item) => item.roles === "staff"
  )!

  console.log("Roles berhasil ditambahkan")

  // --------------------------------------------------
  // 3. ADMINS
  // --------------------------------------------------

  const adminPassword = await bcrypt.hash("admin123", 10)
  const staffPassword = await bcrypt.hash("staff123", 10)

  await db.insert(admins).values([
    {
      nama: "Administrator NekGroo",
      email: "admin@nekgroo.com",
      password: adminPassword,
      idRoles: adminRole.idRoles,
    },
    {
      nama: "Staff NekGroo",
      email: "staff@nekgroo.com",
      password: staffPassword,
      idRoles: staffRole.idRoles,
    },
  ])

  console.log("Admins berhasil ditambahkan")

  // --------------------------------------------------
  // 4. PELANGGAN
  // --------------------------------------------------

  const insertedCustomers = await db
    .insert(pelanggan)
    .values([
      {
        nama: "Ajeng Permata",
        email: "ajeng@example.com",
        phone: "081234567801",
        alamat: "Yogyakarta",
      },
      {
        nama: "Rizky Pratama",
        email: "rizky@example.com",
        phone: "081234567802",
        alamat: "Bantul, Yogyakarta",
      },
      {
        nama: "Nadia Putri",
        email: "nadia@example.com",
        phone: "081234567803",
        alamat: "Sleman, Yogyakarta",
      },
    ])
    .returning()

  const [customer1, customer2, customer3] = insertedCustomers

  console.log("Pelanggan berhasil ditambahkan")

  // --------------------------------------------------
  // 5. KUCING
  // --------------------------------------------------

  const insertedCats = await db
    .insert(kucing)
    .values([
      {
        nama: "Mochi",
        ras: "Persia",
        kategori: "adult",
        jenisKelamin: "Betina",
        hitungKunjungan: 3,
        idPelanggan: customer1.idPelanggan,
      },
      {
        nama: "Milo",
        ras: "British Shorthair",
        kategori: "kitten",
        jenisKelamin: "Jantan",
        hitungKunjungan: 1,
        idPelanggan: customer1.idPelanggan,
      },
      {
        nama: "Luna",
        ras: "Anggora",
        kategori: "adult",
        jenisKelamin: "Betina",
        hitungKunjungan: 2,
        idPelanggan: customer2.idPelanggan,
      },
      {
        nama: "Oyen",
        ras: "Domestic Shorthair",
        kategori: "kitten",
        jenisKelamin: "Jantan",
        hitungKunjungan: 0,
        idPelanggan: customer3.idPelanggan,
      },
    ])
    .returning()

  const [cat1, cat2, cat3, cat4] = insertedCats

  console.log("Kucing berhasil ditambahkan")

  // --------------------------------------------------
  // 6. GROOMING
  // --------------------------------------------------

  const insertedGrooming = await db
    .insert(grooming)
    .values([
      {
        jenis: "daily",
        kategori: "kitten",
        harga: 50000,
      },
      {
        jenis: "daily",
        kategori: "adult",
        harga: 65000,
      },
      {
        jenis: "kutu",
        kategori: "kitten",
        harga: 65000,
      },
      {
        jenis: "kutu",
        kategori: "adult",
        harga: 80000,
      },
      {
        jenis: "jamur",
        kategori: "kitten",
        harga: 75000,
      },
      {
        jenis: "jamur",
        kategori: "adult",
        harga: 90000,
      },
      {
        jenis: "full",
        kategori: "kitten",
        harga: 85000,
      },
      {
        jenis: "full",
        kategori: "adult",
        harga: 100000,
      },
    ])
    .returning()

  const dailyKitten = insertedGrooming.find(
    (item) => item.jenis === "daily" && item.kategori === "kitten"
  )!

  const dailyAdult = insertedGrooming.find(
    (item) => item.jenis === "daily" && item.kategori === "adult"
  )!

  const fullAdult = insertedGrooming.find(
    (item) => item.jenis === "full" && item.kategori === "adult"
  )!

  console.log("Grooming berhasil ditambahkan")

  // --------------------------------------------------
  // 7. BOOKING
  // --------------------------------------------------

  const insertedBookings = await db
    .insert(booking)
    .values([
      {
        idPelanggan: customer1.idPelanggan,
        jadwal: getDate(1),
        slot: 1,
        status: "scheduled",
      },
      {
        idPelanggan: customer2.idPelanggan,
        jadwal: getDate(2),
        slot: 2,
        status: "scheduled",
      },
      {
        idPelanggan: customer3.idPelanggan,
        jadwal: getDate(3),
        slot: 3,
        status: "canceled",
      },
    ])
    .returning()

  const [booking1, booking2, booking3] = insertedBookings

  console.log("Booking berhasil ditambahkan")

  // --------------------------------------------------
  // 8. DETAIL BOOKING
  // --------------------------------------------------

  await db.insert(detailBooking).values([
    {
      idBooking: booking1.idBooking,
      idGrooming: dailyAdult.idGrooming,
      idKucing: cat1.idKucing,
      kategoriUmur: "Adult",
      hargaLayanan: dailyAdult.harga,
    },
    {
      idBooking: booking1.idBooking,
      idGrooming: dailyKitten.idGrooming,
      idKucing: cat2.idKucing,
      kategoriUmur: "Kitten",
      hargaLayanan: dailyKitten.harga,
    },
    {
      idBooking: booking2.idBooking,
      idGrooming: fullAdult.idGrooming,
      idKucing: cat3.idKucing,
      kategoriUmur: "Adult",
      hargaLayanan: fullAdult.harga,
    },
    {
      idBooking: booking3.idBooking,
      idGrooming: dailyKitten.idGrooming,
      idKucing: cat4.idKucing,
      kategoriUmur: "Kitten",
      hargaLayanan: dailyKitten.harga,
    },
  ])

  console.log("Detail booking berhasil ditambahkan")

  // --------------------------------------------------
  // 9. PENGAJUAN BOOKING
  // --------------------------------------------------

  await db.insert(pengajuanBooking).values([
    {
      idBooking: booking1.idBooking,
      jenisPengajuan: "reschedule",
      tanggalReschedule: getDate(4),
      alasan: "Pelanggan meminta perubahan jadwal grooming",
      status: "pending",
    },
    {
      idBooking: booking3.idBooking,
      jenisPengajuan: "pembatalan",
      alasan: "Pelanggan tidak dapat hadir pada jadwal booking",
      status: "disetujui",
    },
  ])

  console.log("Pengajuan booking berhasil ditambahkan")

  // --------------------------------------------------
  // 10. BARANG JASTIP
  // --------------------------------------------------

  const insertedProducts = await db
    .insert(barangJastip)
    .values([
      {
        kode: "makanan-premium",
        namaBarang: "Makanan Kucing Premium",
        harga: 75000,
        stok: 20,
        gambar: null,
      },
      {
        kode: "pasir-kucing",
        namaBarang: "Pasir Kucing Wangi",
        harga: 45000,
        stok: 15,
        gambar: null,
      },
      {
        kode: "vitamin-kucing",
        namaBarang: "Vitamin Kucing",
        harga: 35000,
        stok: 10,
        gambar: null,
      },
      {
        kode: "shampoo-kucing",
        namaBarang: "Shampoo Kucing",
        harga: 55000,
        stok: 8,
        gambar: null,
      },
    ])
    .returning()

  const [product1, product2, product3] = insertedProducts

  console.log("Barang jastip berhasil ditambahkan")

  // --------------------------------------------------
  // 11. JASTIP
  // --------------------------------------------------

  const insertedJastip = await db
    .insert(jastip)
    .values([
      {
        idPelanggan: customer1.idPelanggan,
        totalHarga: 120000,
      },
      {
        idPelanggan: customer2.idPelanggan,
        totalHarga: 35000,
      },
    ])
    .returning()

  const [jastip1, jastip2] = insertedJastip

  console.log("Jastip berhasil ditambahkan")

  // --------------------------------------------------
  // 12. DETAIL JASTIP
  // --------------------------------------------------

  await db.insert(detailJastip).values([
    {
      idJastip: jastip1.idJastip,
      idBarangJastip: product1.idBarangJastip,
      jumlah: 1,
      subtotal: 75000,
    },
    {
      idJastip: jastip1.idJastip,
      idBarangJastip: product2.idBarangJastip,
      jumlah: 1,
      subtotal: 45000,
    },
    {
      idJastip: jastip2.idJastip,
      idBarangJastip: product3.idBarangJastip,
      jumlah: 1,
      subtotal: 35000,
    },
  ])

  console.log("Detail jastip berhasil ditambahkan")

  // --------------------------------------------------
  // 13. VOUCHER
  // --------------------------------------------------

  const insertedVouchers = await db
    .insert(voucher)
    .values([
      {
        idKucing: cat1.idKucing,
        kodeVoucher: "MOCHI10",
        status: "unused",
        tipeDiskon: "persen",
        nilaiDiskon: 10,
      },
      {
        idKucing: cat3.idKucing,
        kodeVoucher: "LUNA15000",
        status: "used",
        tipeDiskon: "nominal",
        nilaiDiskon: 15000,
      },
      {
        idKucing: null,
        kodeVoucher: "WELCOME5",
        status: "unused",
        tipeDiskon: "persen",
        nilaiDiskon: 5,
      },
    ])
    .returning()

  const [, voucher2] = insertedVouchers

  console.log("Voucher berhasil ditambahkan")

  // --------------------------------------------------
  // 14. DETAIL VOUCHER
  // --------------------------------------------------

  await db.insert(detailVoucher).values([
    {
      idVoucher: insertedVouchers[0].idVoucher,
      idPelanggan: customer1.idPelanggan,
      tanggalDigunakan: null,
      keterangan: "Voucher diskon untuk Mochi",
    },
    {
      idVoucher: voucher2.idVoucher,
      idPelanggan: customer2.idPelanggan,
      tanggalDigunakan: new Date(),
      keterangan: "Voucher telah digunakan",
    },
  ])

  console.log("Detail voucher berhasil ditambahkan")

  // --------------------------------------------------
  // 15. PEMBAYARAN
  // --------------------------------------------------

  await db.insert(pembayaran).values([
    {
      idBooking: booking1.idBooking,
      idJastip: jastip1.idJastip,
      totalHarga: 235000,
      jumlahDiskon: 0,
      hargaSetelahDiskon: 235000,
      metodePembayaran: "QRIS",
      status: "unpaid",
      waktuPembayaran: null,
    },
    {
      idBooking: booking2.idBooking,
      idJastip: jastip2.idJastip,
      totalHarga: 135000,
      jumlahDiskon: 15000,
      hargaSetelahDiskon: 120000,
      metodePembayaran: "COD",
      status: "Paid",
      waktuPembayaran: new Date(),
    },
    {
      idBooking: booking3.idBooking,
      idJastip: null,
      totalHarga: 50000,
      jumlahDiskon: 0,
      hargaSetelahDiskon: 50000,
      metodePembayaran: "QRIS",
      status: "unpaid",
      waktuPembayaran: null,
    },
  ])

  console.log("Pembayaran berhasil ditambahkan")

  console.log("-----------------------------------")
  console.log("SEED NEKGROO BERHASIL!")
  console.log("-----------------------------------")
}

seed().catch((error) => {
  console.error("Gagal menjalankan seed:", error)
  process.exit(1)
})
import { BARANG_SEED, GROOMING_SEED } from "../lib/catalog";
import { db } from "./drizzle";
import { barangJastip, grooming, roles, voucher } from "./schema";

// Data awal untuk mengisi tabel voucher. Bukan dipakai untuk validasi:
// pengecekan kode selalu membaca tabel voucher di database.
const VOUCHER_SEED: Array<{
    kode: string;
    tipeDiskon: "persen" | "nominal";
    nilaiDiskon: number;
}> = [
    { kode: "NEKGROO10", tipeDiskon: "persen", nilaiDiskon: 10 },
    { kode: "HEMAT5000", tipeDiskon: "nominal", nilaiDiskon: 40000 },
];

const ROLE_SEED = [
    { roles: "admin", permission: "All" },
    { roles: "staff", permission: "scheduling" },
    { roles: "staff", permission: "book" },
    { roles: "staff", permission: "payment" },
] as const;

async function seedRoles() {
    const existing = await db
        .select({ roles: roles.roles, permission: roles.permission })
        .from(roles);

    const existingKeys = new Set(
        existing.map((row) => `${row.roles}:${row.permission}`),
    );

    const missing = ROLE_SEED.filter(
        (row) => !existingKeys.has(`${row.roles}:${row.permission}`),
    ).map((row) => ({
        roles: row.roles,
        permission: row.permission,
    }));

    if (missing.length > 0) {
        await db.insert(roles).values(missing);
    }
}

async function main() {
    await seedRoles();

    await db.insert(grooming).values(GROOMING_SEED).onConflictDoNothing();

    // Stok tidak ditimpa supaya seed ulang tidak mengembalikan stok yang terjual.
    await db.insert(barangJastip).values(BARANG_SEED).onConflictDoNothing();

    // Status voucher tidak ditimpa supaya voucher yang sudah terpakai tetap used.
    await db
        .insert(voucher)
        .values(
            VOUCHER_SEED.map((item) => ({
                kodeVoucher: item.kode,
                tipeDiskon: item.tipeDiskon,
                nilaiDiskon: item.nilaiDiskon,
            })),
        )
        .onConflictDoNothing();

    console.log("Seed selesai: roles, grooming, barang_jastip, voucher.");
}

main().catch((error) => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
});
