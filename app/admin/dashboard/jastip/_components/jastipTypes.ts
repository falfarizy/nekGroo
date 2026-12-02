export type Product = {
  idBarangJastip: number
  kode?: string
  namaBarang: string
  harga: number | string
  stok: number
  gambar?: string | null
  kategori?: string
}

export const initialForm = {
  namaBarang: "",
  harga: "",
  stok: "",
  gambar: "",
}

export function formatRupiah(value: number | string) {
  return Number(value || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  })
}
