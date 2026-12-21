import { and, asc, eq, gte } from "drizzle-orm"
import { connection } from "next/server"

import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"
import { db } from "@/app/db"
import {
  barangJastip,
  booking,
  detailBooking,
  detailJastip,
  grooming,
  kucing,
  pelanggan,
  pembayaran,
  penutupanToko
} from "@/app/db/schema"
import { getClosureDates } from "@/app/lib/store-availability"
import { getTodayDate } from "./jadwalUtils"

export async function getJadwalData() {
  await connection()

  const [bookings, customers, details, payments, jastipDetails, closures] = await Promise.all([
    db
      .select()
      .from(booking)
      .where(eq(booking.status, "scheduled"))
      .orderBy(asc(booking.jadwal), asc(booking.slot)),

    db.select().from(pelanggan),

    db
      .select({
        detail: detailBooking,
        kucing: kucing,
        grooming: grooming
      })
      .from(detailBooking)
      .leftJoin(
        kucing,
        eq(detailBooking.idKucing, kucing.idKucing)
      )
      .leftJoin(
        grooming,
        eq(detailBooking.idGrooming, grooming.idGrooming)
      ),

    db.select().from(pembayaran),

    db
      .select({
        detail: detailJastip,
        barang: barangJastip
      })
      .from(detailJastip)
      .leftJoin(
        barangJastip,
        eq(detailJastip.idBarangJastip, barangJastip.idBarangJastip)
      ),

    db
      .select()
      .from(penutupanToko)
      .where(
        and(
          eq(penutupanToko.aktif, true),
          gte(penutupanToko.selesai, new Date())
        )
      )
      .orderBy(asc(penutupanToko.mulai))
  ])

  const today = getTodayDate()

  const bookingData: BookingTerbaruItem[] = bookings.map(item => {
    const payment =
      payments.find(
        payment =>
          payment.idBooking === item.idBooking ||
          item.idPembayaran === payment.idPembayaran
      ) ?? null

    const jastipItems = payment?.idJastip
      ? jastipDetails.filter(
          detail => detail.detail.idJastip === payment.idJastip
        )
      : []

    return {
      idBooking: item.idBooking,
      bookingCode: `BK-${String(item.idBooking).padStart(4, "0")}`,
      jadwal: item.jadwal,
      slot: item.slot,
      status: item.status,
      isReschedule: item.isReschedule,
      alasanReschedule: item.alasanReschedule,
      pelanggan:
        customers.find(
          customer => customer.idPelanggan === item.idPelanggan
        ) ?? null,
      detailBooking: details
        .filter(detail => detail.detail.idBooking === item.idBooking)
        .map(detail => ({
          idDetailBooking: detail.detail.idDetailBooking,
          kategoriUmur: detail.detail.kategoriUmur,
          hargaLayanan: detail.detail.hargaLayanan,
          kucing: detail.kucing,
          grooming: detail.grooming
        })),
      pembayaran: payment
        ? {
            totalHarga: payment.totalHarga,
            jumlahDiskon: payment.jumlahDiskon,
            hargaSetelahDiskon: payment.hargaSetelahDiskon,
            metodePembayaran: payment.metodePembayaran,
            status: payment.status
          }
        : null,
      jastip: jastipItems.map(item => ({
        idDetailJastip: item.detail.idDetailJastip,
        kode: item.barang?.kode ?? "-",
        namaBarang: item.barang?.namaBarang ?? "Barang tidak ditemukan",
        jumlah: item.detail.jumlah,
        subtotal: item.detail.subtotal
      }))
    }
  })

  const todayBookings = bookingData.filter(
    item => item.jadwal === today
  )

  const upcomingBookings = bookingData.filter(
    item => item.jadwal > today
  )

  // Tanggal yang ditutup (Asia/Jakarta) dipakai untuk menandai booking yang
  // jadwalnya berbenturan dengan penutupan toko.
  const closedDates: Record<string, string> = {}
  const closureData = closures.map(closure => {
    const dates = getClosureDates(closure.mulai, closure.selesai)

    for (const date of dates) {
      if (!closedDates[date]) closedDates[date] = closure.alasan
    }

    const closedSet = new Set(dates)

    return {
      ...closure,
      affectedBookings: bookingData.filter(item =>
        closedSet.has(item.jadwal)
      ).length
    }
  })

  return {
    today,
    bookings,
    bookingData,
    todayBookings,
    upcomingBookings,
    closedDates,
    closureData
  }
}
