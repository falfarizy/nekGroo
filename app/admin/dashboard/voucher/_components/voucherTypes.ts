export type AdminVoucher = {
  idVoucher: number
  kodeVoucher: string
  status: "used" | "unused"
  tipeDiskon: "persen" | "nominal"
  nilaiDiskon: number | string
  kucing: {
    idKucing: number
    nama: string
    ras: string | null
    kategori: string
    jenisKelamin: string | null
    hitungKunjungan: number
  } | null
  pemilikTerSering: {
    idPelanggan: number
    nama: string
    phone: string
    totalGrooming: number
  } | null
  penggunaan: {
    tanggalDigunakan: string | null
    keterangan: string | null
    digunakanOleh: { idPelanggan: number; nama: string; phone: string } | null
  } | null
}

export function formatTanggal(value?: string | null) {
  if (!value) return "-"
  const date = new Date(value)
  if (isNaN(date.getTime())) return value
  return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
}

export function formatDiskon(tipe: "persen" | "nominal", nilai: number | string) {
  const n = Number(nilai || 0)
  if (tipe === "persen") return `${n}%`
  return `Rp ${n.toLocaleString("id-ID")}`
}
