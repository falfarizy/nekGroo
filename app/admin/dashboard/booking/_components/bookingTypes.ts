export type Booking = {
  idBooking: number
  idPembayaran?: number | null
  bookingCode?: string | null
  jadwal: string
  status: "pending" | "scheduled" | "canceled" | string
  pelanggan?: {
    nama?: string | null
    email?: string | null
  } | null
  detailBooking?: {
    kucing?: {
      nama?: string | null
    } | null
    grooming?: {
      jenis?: string | null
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
  return booking.bookingCode || `BK-${booking.idBooking}`
}

export function getBookingPayment(booking: Booking) {
  const payment = Array.isArray(booking.pembayaran)
    ? booking.pembayaran[0]
    : booking.pembayaran

  return payment ?? null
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
