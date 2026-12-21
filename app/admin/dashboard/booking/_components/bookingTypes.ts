import type { BookingTerbaruItem, GroomingJenis } from "./types"

export type BookingPayment = {
  idPembayaran?: number
  status: string
  totalHarga: number | string
  jumlahDiskon?: number | null
  hargaSetelahDiskon?: number | string
  metodePembayaran?: "QRIS" | "COD"
  waktuPembayaran?: string | Date | null
}

export type Booking = {
  idBooking: number
  idPembayaran?: number | null
  bookingCode?: string | null
  jadwal: string
  slot?: number
  status: "pending" | "scheduled" | "canceled" | string
  isReschedule?: boolean | null
  alasanReschedule?: string | null
  pelanggan?: {
    nama?: string | null
    email?: string | null
    phone?: string | null
    alamat?: string | null
  } | null
  detailBooking?: {
    idDetailBooking?: number
    kategoriUmur?: "Kitten" | "Adult"
    hargaLayanan?: number
    kucing?: {
      nama?: string | null
      ras?: string | null
      kategori?: "kitten" | "adult"
      jenisKelamin?: string | null
    } | null
    grooming?: {
      jenis?: string | null
      kategori?: "kitten" | "adult"
      harga?: number
    } | null
  }[]
  pembayaran?:
    | {
        idPembayaran?: number
        status: string
        totalHarga: number | string
        waktuPembayaran?: string | Date | null
      }[]
    | {
        idPembayaran?: number
        status: string
        totalHarga: number | string
        waktuPembayaran?: string | Date | null
      }
    | null
}

export function getBookingCode(booking: Booking) {
  return booking.bookingCode || `BK-${String(booking.idBooking).padStart(4, "0")}`
}

export function getBookingPayment(booking: Booking) {
  const payment = Array.isArray(booking.pembayaran)
    ? booking.pembayaran[0]
    : booking.pembayaran

  return payment ?? null
}

export function toBookingDetailItem(booking: Booking): BookingTerbaruItem {
  const payment = getBookingPayment(booking)

  return {
    idBooking: booking.idBooking,
    bookingCode: getBookingCode(booking),
    jadwal: booking.jadwal,
    slot: booking.slot ?? 1,
    status: (booking.status as BookingTerbaruItem["status"]) || "pending",
    isReschedule: booking.isReschedule ?? null,
    alasanReschedule: booking.alasanReschedule ?? null,
    pelanggan: booking.pelanggan
      ? {
          nama: booking.pelanggan.nama ?? "Pelanggan tidak tersedia",
          email: booking.pelanggan.email ?? null,
          phone: booking.pelanggan.phone ?? "-",
          alamat: booking.pelanggan.alamat ?? "-"
        }
      : null,
    detailBooking: (booking.detailBooking ?? []).map((detail, index) => ({
      idDetailBooking: detail.idDetailBooking ?? index + 1,
      kategoriUmur: detail.kategoriUmur ?? "Adult",
      hargaLayanan: detail.hargaLayanan ?? detail.grooming?.harga ?? 0,
      kucing: detail.kucing
        ? {
            nama: detail.kucing.nama ?? "-",
            ras: detail.kucing.ras ?? null,
            kategori: detail.kucing.kategori ?? "adult",
            jenisKelamin: detail.kucing.jenisKelamin ?? null
          }
        : null,
      grooming: detail.grooming
        ? {
            jenis: (detail.grooming.jenis as GroomingJenis) ?? "daily",
            kategori: detail.grooming.kategori ?? "adult",
            harga: detail.grooming.harga ?? 0
          }
        : null
    })),
    pembayaran: payment
      ? {
          totalHarga: Number(payment.totalHarga ?? 0),
          jumlahDiskon: payment.jumlahDiskon ?? null,
          hargaSetelahDiskon: Number(payment.hargaSetelahDiskon ?? payment.totalHarga ?? 0),
          metodePembayaran: payment.metodePembayaran ?? "QRIS",
          status: (payment.status as NonNullable<BookingTerbaruItem["pembayaran"]>["status"]) ?? "unpaid"
        }
      : null,
    jastip: booking.jastip ?? []
  }
}

export function formatDate(date: string) {
  const parsedDate = new Date(date)

  if (isNaN(parsedDate.getTime())) {
    return "-"
  }

  return parsedDate.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short"
  })
}
