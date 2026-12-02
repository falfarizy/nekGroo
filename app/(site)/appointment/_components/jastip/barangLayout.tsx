"use client"

import FloatingBar from "./_components/floatingBar"
import { buatRingkasan, type Barang } from "./_components/listBarang"
import KatalogBarang from "./katalogBarang"

interface BarangLayoutProps {
    items: Barang[]
    loading?: boolean
    error?: string | null
    quantities: Record<string, number>
    onQuantityChange: (id: string, delta: number) => void
    onToggleSelect: (id: string) => void
}

export default function BarangLayout({
    items,
    loading = false,
    error = null,
    quantities,
    onQuantityChange,
    onToggleSelect,
}: BarangLayoutProps) {
    const ringkasan = buatRingkasan(quantities, items)

    return (
        <div className="flex flex-col gap-6 px-4 sm:px-6 py-6 sm:py-8">
            <div className="relative overflow-hidden rounded-3xl border border-[#DCE6D7] bg-gradient-to-br from-[#F5FAF3] via-white to-[#EEF4E8] p-6 sm:p-8">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#DCEAD5]/60 blur-2xl" />
                <div className="absolute -bottom-8 left-10 h-24 w-24 rounded-full bg-[#E9F0E2]/80 blur-2xl" />
                <div className="relative max-w-2xl">
                    <p className="font-dmsans text-[12px] font-semibold tracking-[0.18em] text-[#6C8A74] uppercase">
                        NekGroo Jastip
                    </p>
                    <h1 className="mt-2 font-fraunces text-[32px] sm:text-[40px] leading-tight text-[#233D31]">
                        Jasa Titip Kebutuhan Si Meong
                    </h1>
                    <p className="mt-3 font-dmsans text-[14px] sm:text-[15px] leading-7 text-[#667569]">
                        Pilih produk favorit kucingmu, atur jumlahnya, dan lanjutkan pembayaran dengan mudah.
                        Stok ditampilkan sesuai ketersediaan saat ini.
                    </p>
                </div>
            </div>

            {error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-dmsans text-[13px] text-red-700">
                    {error}. Menampilkan data terakhir yang tersedia.
                </div>
            )}

            <KatalogBarang
                items={items}
                loading={loading}
                quantities={quantities}
                onQuantityChange={onQuantityChange}
                onToggleSelect={onToggleSelect}
            />

            <FloatingBar ringkasan={ringkasan} />
        </div>
    )
}
