export type GroomingJenis = "daily" | "kutu" | "jamur" | "full"

export interface BookingTerbaruItem {
  idBooking: number
  bookingCode: string
  jadwal: string
  slot: number
  status: "pending" | "scheduled" | "canceled"
  isReschedule: boolean | null
  alasanReschedule: string | null
  pelanggan: {
    nama: string
    email: string | null
    phone: string
    alamat: string
  } | null
  detailBooking: Array<{
    idDetailBooking: number
    kategoriUmur: "Kitten" | "Adult"
    hargaLayanan: number
    kucing: {
      nama: string
      ras: string | null
      kategori: "kitten" | "adult"
      jenisKelamin: string | null
    } | null
    grooming: {
      jenis: GroomingJenis
      kategori: "kitten" | "adult"
      harga: number
    } | null
  }>
  pembayaran: {
    totalHarga: number
    jumlahDiskon: number | null
    hargaSetelahDiskon: number
    metodePembayaran: "QRIS" | "COD"
    status: "Paid" | "unpaid" | "waiting_verification" | "rejected"
  } | null
  jastip: Array<{
    idDetailJastip: number
    kode: string
    namaBarang: string
    jumlah: number
    subtotal: number
  }>
}
