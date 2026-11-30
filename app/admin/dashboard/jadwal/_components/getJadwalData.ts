import { and, asc, eq, gte } from "drizzle-orm"
import { connection } from "next/server"

import { db } from "@/app/db"
import {
  booking,
  detailBooking,
  grooming,
  kucing,
  pelanggan,
  penutupanToko
} from "@/app/db/schema"
import { getClosureDates } from "@/app/lib/store-availability"
import { getTodayDate } from "./jadwalUtils"

export async function getJadwalData() {
  await connection()

  const [bookings, customers, details, closures] = await Promise.all([
    db
      .select()
      .from(booking)
      .where(eq(booking.status, "scheduled"))
      .orderBy(asc(booking.jadwal)),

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

  const bookingData = bookings.map(item => ({
    ...item,
    bookingCode: `BK-${String(item.idBooking).padStart(4, "0")}`,

    pelanggan:
      customers.find(
        customer => customer.idPelanggan === item.idPelanggan
      ) ?? null,

    detailBooking: details
      .filter(detail => detail.detail.idBooking === item.idBooking)
      .map(detail => ({
        ...detail.detail,
        kucing: detail.kucing,
        grooming: detail.grooming
      }))
  }))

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
