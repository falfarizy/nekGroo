import { count, desc, eq } from "drizzle-orm"

import { db } from "@/app/db"
import {
  booking,
  barangJastip,
  pelanggan,
  detailBooking,
  detailJastip,
  grooming,
  kucing,
  pembayaran
} from "@/app/db/schema"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export interface DashboardData {
  today: string
  totalBooking: number
  bookingHariIni: number
  totalProduk: number
  totalPelanggan: number
  todayBookings: BookingTerbaruItem[]
  bookings: BookingTerbaruItem[]
}

function getTodayDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta"
  }).format(new Date())
}

export async function getDashboardData(): Promise<DashboardData> {
  const today = getTodayDate()

  const [
    totalBookingResult,
    bookingHariIniResult,
    totalProdukResult,
    totalPelangganResult,
    allBookings,
    customers,
    details,
    payments,
    jastipDetails
  ] = await Promise.all([
    db
      .select({ total: count() })
      .from(booking),

    db
      .select({ total: count() })
      .from(booking)
      .where(eq(booking.jadwal, today)),

    db
      .select({ total: count() })
      .from(barangJastip),

    db
      .select({ total: count() })
      .from(pelanggan),

    db
      .select()
      .from(booking)
      .orderBy(desc(booking.jadwal), desc(booking.idBooking)),

    db
      .select()
      .from(pelanggan),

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
      .from(pembayaran),

    db
      .select({
        detail: detailJastip,
        barang: barangJastip
      })
      .from(detailJastip)
      .leftJoin(
        barangJastip,
        eq(detailJastip.idBarangJastip, barangJastip.idBarangJastip)
      )
  ])

  const bookings: BookingTerbaruItem[] = allBookings.map(item => {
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

  const todayBookings = bookings
    .filter(item => item.jadwal === today)
    .sort((a, b) => a.slot - b.slot)

  return {
    today,
    totalBooking: totalBookingResult[0]?.total ?? 0,
    bookingHariIni: bookingHariIniResult[0]?.total ?? 0,
    totalProduk: totalProdukResult[0]?.total ?? 0,
    totalPelanggan: totalPelangganResult[0]?.total ?? 0,
    todayBookings,
    bookings
  }
}
