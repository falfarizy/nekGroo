import { NextResponse } from "next/server"
import { desc, eq } from "drizzle-orm"

import { db } from "@/app/db"
import { booking, detailBooking, detailVoucher, kucing, pelanggan, voucher } from "@/app/db/schema"
import { getSession } from "@/app/lib/auth"

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    const vouchers = await db.select().from(voucher).orderBy(desc(voucher.idVoucher))
    const cats = await db.select().from(kucing)
    const customers = await db.select().from(pelanggan)
    const usageRows = await db.select().from(detailVoucher)
    const details = await db.select({ detail: detailBooking, booking: booking }).from(detailBooking).leftJoin(booking, eq(detailBooking.idBooking, booking.idBooking))

    // Hitung pemilik paling sering menemani grooming per kucing (berdasarkan booking).
    const freq = new Map<number, Map<number, number>>()
    for (const row of details) {
      const idKucing = row.detail.idKucing
      const idPelanggan = row.booking?.idPelanggan
      if (!idKucing || !idPelanggan) continue
      const m = freq.get(idKucing) ?? new Map<number, number>()
      m.set(idPelanggan, (m.get(idPelanggan) ?? 0) + 1)
      freq.set(idKucing, m)
    }

    const result = vouchers.map((v) => {
      const cat = cats.find((c) => c.idKucing === v.idKucing) ?? null
      const usage = usageRows.find((u) => u.idVoucher === v.idVoucher) ?? null
      const usageCustomer = usage ? customers.find((c) => c.idPelanggan === usage.idPelanggan) ?? null : null

      let frequentOwner: { idPelanggan: number; nama: string; phone: string; totalGrooming: number } | null = null
      if (v.idKucing) {
        const m = freq.get(v.idKucing)
        if (m && m.size > 0) {
          let bestId: number | null = null
          let bestCount = -1
          for (const [idPelanggan, count] of m.entries()) {
            if (count > bestCount) {
              bestCount = count
              bestId = idPelanggan
            }
          }
          if (bestId != null) {
            const owner = customers.find((c) => c.idPelanggan === bestId)
            if (owner) {
              frequentOwner = {
                idPelanggan: owner.idPelanggan,
                nama: owner.nama,
                phone: owner.phone,
                totalGrooming: bestCount,
              }
            }
          }
        }
        // fallback ke pemilik terdaftar kucing bila belum ada riwayat booking
        if (!frequentOwner && cat) {
          const owner = customers.find((c) => c.idPelanggan === cat.idPelanggan)
          if (owner) {
            frequentOwner = {
              idPelanggan: owner.idPelanggan,
              nama: owner.nama,
              phone: owner.phone,
              totalGrooming: 0,
            }
          }
        }
      }

      return {
        idVoucher: v.idVoucher,
        kodeVoucher: v.kodeVoucher,
        status: v.status,
        tipeDiskon: v.tipeDiskon,
        nilaiDiskon: v.nilaiDiskon,
        kucing: cat
          ? {
              idKucing: cat.idKucing,
              nama: cat.nama,
              ras: cat.ras,
              kategori: cat.kategori,
              jenisKelamin: cat.jenisKelamin,
              hitungKunjungan: cat.hitungKunjungan ?? 0,
            }
          : null,
        pemilikTerSering: frequentOwner,
        penggunaan: usage
          ? {
              tanggalDigunakan: usage.tanggalDigunakan,
              keterangan: usage.keterangan,
              digunakanOleh: usageCustomer
                ? { idPelanggan: usageCustomer.idPelanggan, nama: usageCustomer.nama, phone: usageCustomer.phone }
                : null,
            }
          : null,
      }
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error("GET admin vouchers error:", error)
    return NextResponse.json({ message: "Gagal mengambil data voucher" }, { status: 500 })
  }
}
