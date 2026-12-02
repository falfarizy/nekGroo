// Data dan tipe yang dipakai fitur jasa titip (jastip).

export interface Barang {
    id: string
    nama: string
    kategori: string
    stok: number
    harga: number
    gambar: string
}

export const DAFTAR_BARANG: Barang[] = [
    {
        id: "whiskas-400g",
        nama: "Whiskas Adult 400g",
        kategori: "Makanan",
        stok: 24,
        harga: 35000,
        gambar: "/images/jastip/whiskas-400g.jpeg",
    },
    {
        id: "excel",
        nama: "Excel Cat Food 500g",
        kategori: "Makanan",
        stok: 20,
        harga: 25000,
        gambar: "/images/jastip/excel.jpeg",
    },
    {
        id: "growssy",
        nama: "Growssy Cat Food 500g",
        kategori: "Makanan",
        stok: 18,
        harga: 25000,
        gambar: "/images/jastip/growssy.jpeg",
    },
    {
        id: "markotops",
        nama: "Markotop's Cat Litter 5L",
        kategori: "Pasir",
        stok: 15,
        harga: 45000,
        gambar: "/images/jastip/markotops.jpeg",
    },
    {
        id: "markotops-tofusoya",
        nama: "Markotop's Tofu Soya 7L",
        kategori: "Pasir",
        stok: 12,
        harga: 65000,
        gambar: "/images/jastip/markotops-tofusoya.jpeg",
    },
    {
        id: "dr-litter",
        nama: "Dr. Litter Cat Litter 5L",
        kategori: "Pasir",
        stok: 10,
        harga: 55000,
        gambar: "/images/jastip/dr.litter.jpeg",
    },
    {
        id: "beauty",
        nama: "Beauty Cat Litter 10L",
        kategori: "Pasir",
        stok: 8,
        harga: 75000,
        gambar: "/images/jastip/beauty.jpeg",
    },
    {
        id: "flucat",
        nama: "Flucat Vitamin Kucing",
        kategori: "Kesehatan",
        stok: 14,
        harga: 35000,
        gambar: "/images/jastip/flucat.jpeg",
    },
    {
        id: "frontline",
        nama: "Frontline Spot On Kucing",
        kategori: "Kesehatan",
        stok: 10,
        harga: 85000,
        gambar: "/images/jastip/frontline.jpeg",
    },
]

// Jumlah barang yang ditampilkan per halaman katalog.
export const BARANG_PER_HALAMAN = 6

export function getKategoriBarang(items: Barang[]): string[] {
    return ["Semua", ...Array.from(new Set(items.map((barang) => barang.kategori)))]
}

// "Semua" selalu tersedia, sisanya diambil dari data barang.
export const KATEGORI_BARANG: string[] = getKategoriBarang(DAFTAR_BARANG)

export interface PesananJastip {
    id: string
    nama: string
    jumlah: number
    harga: number
    subtotal: number
}

export interface RingkasanJastip {
    pesanan: PesananJastip[]
    totalBarang: number
    totalHarga: number
}

export function formatRupiah(angka: number): string {
    return `Rp ${Math.max(0, angka).toLocaleString("id-ID")}`
}

// Ubah jumlah pilihan per barang menjadi rincian pesanan + totalnya.
export function buatRingkasan(
    quantities: Record<string, number>,
    items: Barang[] = DAFTAR_BARANG,
): RingkasanJastip {
    const pesanan: PesananJastip[] = []

    for (const barang of items) {
        const jumlah = Math.min(
            barang.stok,
            Math.max(0, Math.floor(quantities[barang.id] || 0))
        )

        if (jumlah === 0) continue

        pesanan.push({
            id: barang.id,
            nama: barang.nama,
            jumlah,
            harga: barang.harga,
            subtotal: barang.harga * jumlah,
        })
    }

    return {
        pesanan,
        totalBarang: pesanan.reduce((acc, item) => acc + item.jumlah, 0),
        totalHarga: pesanan.reduce((acc, item) => acc + item.subtotal, 0),
    }
}
