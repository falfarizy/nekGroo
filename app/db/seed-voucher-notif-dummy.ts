import { config } from "dotenv"
import { resolve } from "path"
import { and, eq, inArray } from "drizzle-orm"

config({ path: resolve(process.cwd(), ".env") })
config({ path: resolve(process.cwd(), ".env.local"), override: true })

type Dummy = {
  phone: string
  customerName: string
  catName: string
  visitCount: number
  date: string
  slot: number
}

const DUMMIES: Dummy[] = [
  { phone: "081299990011", customerName: "Sari (Dummy Voucher)", catName: "Milo Voucher", visitCount: 10, date: "2026-12-21", slot: 1 },
  { phone: "081299990012", customerName: "Bima (Dummy Voucher)", catName: "Oyen Voucher", visitCount: 10, date: "2026-12-21", slot: 2 },
  { phone: "081299990013", customerName: "Rani (Dummy Voucher)", catName: "Luna Voucher", visitCount: 20, date: "2026-12-21", slot: 3 },
]

async function main() {
  const { db } = await import("./index")
  const { getTxDb } = await import("./transaction")
  const { pelanggan, kucing, grooming, booking, detailBooking, pembayaran, voucher } = await import("./schema")

  const groomingRow = await db
    .select()
    .from(grooming)
    .where(and(eq(grooming.jenis, "daily"), eq(grooming.kategori, "adult")))
    .limit(1)
  const g = groomingRow[0]
  if (!g) {
    console.log("Data grooming daily/adult belum ada. Jalankan db:seed dulu.")
    return
  }

  for (const d of DUMMIES) {
    const existing = await db
      .select({ id: pelanggan.idPelanggan })
      .from(pelanggan)
      .where(eq(pelanggan.phone, d.phone))
      .limit(1)

    if (existing.length > 0) {
      const [cust] = existing
      const catRows = await db.select({ id: kucing.idKucing, nama: kucing.nama, hitungKunjungan: kucing.hitungKunjungan }).from(kucing).where(eq(kucing.idPelanggan, cust.id))
      const bookRows = await db.select({ id: booking.idBooking, jadwal: booking.jadwal, status: booking.status }).from(booking).where(eq(booking.idPelanggan, cust.id))
      const catIds = catRows.map((c) => c.id)
      const vRows = catIds.length ? await db.select({ kode: voucher.kodeVoucher, status: voucher.status, idKucing: voucher.idKucing }).from(voucher).where(inArray(voucher.idKucing, catIds)) : []
      console.log(`[SKIP] ${d.customerName} (${d.phone}) sudah ada.`)
      for (const b of bookRows) console.log(`  - Booking #${b.id} (${b.jadwal}, ${b.status}) -> cek di /cancel pakai ID ini + phone ${d.phone}`)
      for (const c of catRows) console.log(`  - Kucing: ${c.nama} (id ${c.id}, hitungKunjungan=${c.hitungKunjungan})`)
      for (const v of vRows) console.log(`  - Voucher: ${v.kode} [${v.status}] (kucing ${v.idKucing})`)
      continue
    }

    const slotTaken = await db
      .select({ id: booking.idBooking })
      .from(booking)
      .where(and(eq(booking.jadwal, d.date), eq(booking.slot, d.slot), inArray(booking.status, ["pending", "scheduled"])))
      .limit(1)

    if (slotTaken.length > 0) {
      console.log(`[SKIP] Slot ${d.slot} tanggal ${d.date} sudah terpakai untuk ${d.customerName}. Ubah slot di script.`)
      continue
    }

    await getTxDb().transaction(async (tx) => {
      const [cust] = await tx.insert(pelanggan).values({
        nama: d.customerName,
        email: d.phone + "@dummy.nekgroo.test",
        phone: d.phone,
        alamat: "Yogyakarta (dummy voucher test)",
      }).returning({ id: pelanggan.idPelanggan })

      const [cat] = await tx.insert(kucing).values({
        nama: d.catName,
        ras: "Domestic",
        kategori: "adult",
        jenisKelamin: "Betina",
        hitungKunjungan: d.visitCount,
        idPelanggan: cust.id,
      }).returning({ id: kucing.idKucing })

      const [book] = await tx.insert(booking).values({
        idPelanggan: cust.id,
        jadwal: d.date,
        slot: d.slot,
        status: "scheduled",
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
        status: "Paid",
        waktuPembayaran: new Date(),
      }).returning({ id: pembayaran.idPembayaran })

      await tx.update(booking).set({ idPembayaran: pay.id }).where(eq(booking.idBooking, book.id))

      const kodeVoucher = `LOYAL${d.visitCount}-KUCING${cat.id}`
      await tx.insert(voucher).values({
        idKucing: cat.id,
        kodeVoucher,
        status: "unused",
        tipeDiskon: "persen",
        nilaiDiskon: 100,
      })

      console.log(`[OK] ${d.customerName}`)
      console.log(`  phone        : ${d.phone}`)
      console.log(`  booking ID   : ${book.id} (scheduled, ${d.date})`)
      console.log(`  kucing       : ${d.catName} (id ${cat.id}, hitungKunjungan=${d.visitCount})`)
      console.log(`  kode voucher : ${kodeVoucher} (unused, diskon 100% grooming)`)
      console.log(`  -> test notif: buka /cancel, cari Booking ID ${book.id} + phone ${d.phone}`)
    })
  }

  console.log("")
  console.log("Selesai.")
}

main().catch((e) => {
  console.error("Gagal membuat dummy voucher:", e)
  process.exit(1)
})
