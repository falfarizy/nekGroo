import { config } from "dotenv"
import { resolve } from "path"
import { and, eq, inArray } from "drizzle-orm"

config({ path: resolve(process.cwd(), ".env") })
config({ path: resolve(process.cwd(), ".env.local"), override: true })

async function main() {
  const { db } = await import("./index")
  const { getTxDb } = await import("./transaction")
  const { pelanggan, kucing, grooming, booking, detailBooking, pembayaran } = await import("./schema")

  const phone = "081299990010"
  const date = "2026-12-20"
  const slot = 6

  const existing = await db.select({ id: pelanggan.idPelanggan }).from(pelanggan).where(eq(pelanggan.phone, phone)).limit(1)
  if (existing.length > 0) {
    console.log("Dummy loyalty sudah ada (phone:", phone, "). Tidak membuat duplikat.")
    return
  }

  const groomingRow = await db.select().from(grooming).where(and(eq(grooming.jenis, "daily"), eq(grooming.kategori, "adult"))).limit(1)
  const g = groomingRow[0]
  if (!g) {
    console.log("Data grooming daily/adult belum ada. Jalankan db:seed atau isi master grooming dulu.")
    return
  }

  // Pastikan slot tidak bentrok
  const slotTaken = await db.select({ id: booking.idBooking }).from(booking)
    .where(and(eq(booking.jadwal, date), eq(booking.slot, slot), inArray(booking.status, ["pending", "scheduled"])))
    .limit(1)
  if (slotTaken.length > 0) {
    console.log(`Slot ${slot} tanggal ${date} sudah terpakai. Ubah tanggal/slot di script bila perlu.`)
    return
  }

  await getTxDb().transaction(async (tx) => {
    const [cust] = await tx.insert(pelanggan).values({
      nama: "Dummy Loyalty",
      email: "dummy.loyalty@nekgroo.test",
      phone,
      alamat: "Yogyakarta (dummy loyalty test)",
    }).returning({ id: pelanggan.idPelanggan })

    const [cat] = await tx.insert(kucing).values({
      nama: "Mimi Loyalty",
      ras: "Domestic",
      kategori: "adult",
      jenisKelamin: "Betina",
      hitungKunjungan: 9,
      idPelanggan: cust.id,
    }).returning({ id: kucing.idKucing })

    const [book] = await tx.insert(booking).values({
      idPelanggan: cust.id,
      jadwal: date,
      slot,
      status: "pending",
    }).returning({ id: booking.idBooking })

    await tx.insert(detailBooking).values({
      idBooking: book.id,
      idGrooming: g.idGrooming,
      idKucing: cat.id,
      kategoriUmur: "Adult",
      hargaLayanan: g.harga,
    })

    const total = Number(g.harga) + 5000
    const [pay] = await tx.insert(pembayaran).values({
      idBooking: book.id,
      idJastip: null,
      totalHarga: g.harga,
      jumlahDiskon: 0,
      hargaSetelahDiskon: total,
      metodePembayaran: "QRIS",
      status: "waiting_verification",
      waktuPembayaran: new Date(),
    }).returning({ id: pembayaran.idPembayaran })

    await tx.update(booking).set({ idPembayaran: pay.id }).where(eq(booking.idBooking, book.id))

    console.log("Dummy loyalty berhasil dibuat.")
    console.log("- Pelanggan:", "Dummy Loyalty", `(phone ${phone})`)
    console.log("- Kucing: Mimi Loyalty (id:", cat.id, ", hitungKunjungan: 9)")
    console.log("- Booking pending:", book.id, "tanggal", date, "slot", slot)
    console.log("- Pembayaran waiting_verification:", pay.id)
    console.log("")
    console.log("Cara uji: buka Admin > Booking, verifikasi pembayaran booking ini.")
    console.log("Setelah diverifikasi, hitungKunjungan jadi 10 dan voucher LOYAL10-KUCING" + cat.id + " otomatis dibuat.")
  })
}

main().catch((e) => {
  console.error("Gagal membuat dummy loyalty:", e)
  process.exit(1)
})
