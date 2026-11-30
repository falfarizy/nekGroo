export type Booking = {
  idBooking: number
  bookingCode?: string | null
  jadwal: string
  status: string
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
  pembayaran?: {
    status: string
    totalHarga: number | string
  } | null
}

export function getBookingCode(booking: Booking) {
  return booking.bookingCode || `BK-${booking.idBooking}`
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
