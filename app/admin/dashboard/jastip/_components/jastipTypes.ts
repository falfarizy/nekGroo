export type Product = {
  idBarangJastip: number
  namaBarang: string
  harga: number | string
  stok: number
}

export const initialForm = {
  namaBarang: "",
  harga: "",
  stok: ""
}

export function formatRupiah(value: number | string) {
  return Number(value || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  })
}
