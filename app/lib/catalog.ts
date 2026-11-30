import {
    POTONGAN_HARGA_KITTEN,
    SERVICES,
    hargaAngka,
} from "@/app/(site)/appointment/_components/formK/listServices";
import { DAFTAR_BARANG } from "@/app/(site)/appointment/_components/jastip/_components/listBarang";

export { SERVICES };
export { DAFTAR_BARANG };

export type GroomingJenis = "daily" | "kutu" | "jamur" | "full";
export type KategoriKucing = "kitten" | "adult";

// ID yang dipakai frontend tidak persis sama dengan enum DB.
// Frontend "lengkap" disimpan sebagai "full" di tabel grooming.
export const SERVICE_ID_TO_GROOMING: Record<string, GroomingJenis> = {
    daily: "daily",
    kutu: "kutu",
    jamur: "jamur",
    lengkap: "full",
};

export function mapServiceIdToGrooming(id: string): GroomingJenis | null {
    return SERVICE_ID_TO_GROOMING[id.trim().toLowerCase()] ?? null;
}

// Label paket yang ditampilkan di admin dan halaman customer.
export const GROOMING_LABEL: Record<GroomingJenis, string> = {
    daily: "Grooming Sehat",
    kutu: "Grooming Kutu",
    jamur: "Grooming Jamur",
    full: "Grooming Lengkap",
};

export const GROOMING_SEED: Array<{
    jenis: GroomingJenis;
    kategori: KategoriKucing;
    harga: number;
}> = SERVICES.flatMap((service) => {
    const jenis = mapServiceIdToGrooming(service.id);
    if (!jenis) return [];

    const hargaAdult = hargaAngka(service.harga);

    return [
        { jenis, kategori: "adult" as const, harga: hargaAdult },
        {
            jenis,
            kategori: "kitten" as const,
            harga: Math.max(0, hargaAdult - POTONGAN_HARGA_KITTEN),
        },
    ];
});

export const BARANG_SEED = DAFTAR_BARANG.map((barang) => ({
    kode: barang.id,
    namaBarang: barang.nama,
    harga: barang.harga,
    stok: barang.stok,
    gambar: barang.gambar,
}));
