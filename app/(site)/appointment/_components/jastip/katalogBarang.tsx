"use client"

import { useState } from "react"
import Image from "next/image"
import MinusIcon from "@/app/components/icons/minusIcon"
import PlusIcon from "@/app/components/icons/plusIcon"
import {
    BARANG_PER_HALAMAN,
    formatRupiah,
    getKategoriBarang,
    type Barang,
} from "./_components/listBarang"

interface KatalogBarangProps {
    items: Barang[]
    loading?: boolean
    quantities: Record<string, number>
    onQuantityChange: (id: string, delta: number) => void
    onToggleSelect: (id: string) => void
}

export default function KatalogBarang({
    items,
    loading = false,
    quantities,
    onQuantityChange,
    onToggleSelect,
}: KatalogBarangProps) {
    const [kategoriAktif, setKategoriAktif] = useState("Semua")
    const [halamanAktif, setHalamanAktif] = useState(1)

    const kategoriBarang = getKategoriBarang(items)
    const kategoriSaatIni = kategoriBarang.includes(kategoriAktif) ? kategoriAktif : "Semua"

    const daftarBarang =
        kategoriSaatIni === "Semua"
            ? items
            : items.filter((barang) => barang.kategori === kategoriSaatIni)

    const totalHalaman = Math.max(1, Math.ceil(daftarBarang.length / BARANG_PER_HALAMAN))
    const halamanSaatIni = Math.min(halamanAktif, totalHalaman)
    const barangHalamanIni = daftarBarang.slice(
        (halamanSaatIni - 1) * BARANG_PER_HALAMAN,
        halamanSaatIni * BARANG_PER_HALAMAN
    )

    const gantiKategori = (kategori: string) => {
        setKategoriAktif(kategori)
        setHalamanAktif(1)
    }

    if (loading) {
        return (
            <div className="rounded-[18px] border border-[#E4E5DA] bg-white px-6 py-12 text-center font-dmsans text-[14px] text-[#737A70]">
                Memuat produk jastip...
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-6">
            <div
                role="group"
                aria-label="Filter kategori barang"
                className="flex flex-wrap gap-2"
            >
                {kategoriBarang.map((kategori) => {
                    const isActive = kategoriSaatIni === kategori
                    return (
                        <button
                            key={kategori}
                            type="button"
                            onClick={() => gantiKategori(kategori)}
                            aria-pressed={isActive}
                            className={`rounded-full px-4 py-2 font-dmsans text-[13px] font-medium transition-all ${
                                isActive
                                    ? "bg-[#286044] text-white shadow-sm shadow-[#286044]/20"
                                    : "bg-white border border-[#DCE6D7] text-[#4F6656] hover:border-[#9DB8A3] hover:bg-[#F7FAF5]"
                            }`}
                        >
                            {kategori}
                        </button>
                    )
                })}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {barangHalamanIni.map((barang) => {
                    const jumlah = quantities[barang.id] || 0
                    const isSelected = jumlah > 0
                    const isHabis = barang.stok === 0
                    const stokMenipis = !isHabis && barang.stok <= 5

                    return (
                        <div
                            key={barang.id}
                            className={`group flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                                isHabis
                                    ? "border-[#E4E5DA] opacity-65"
                                    : isSelected
                                      ? "border-[#286044] shadow-lg shadow-[#286044]/10 ring-1 ring-[#286044]/20"
                                      : "border-[#E4E5DA] hover:-translate-y-0.5 hover:border-[#BFD0B5] hover:shadow-md"
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => !isHabis && onToggleSelect(barang.id)}
                                disabled={isHabis}
                                aria-pressed={isSelected}
                                className="w-full text-left disabled:cursor-not-allowed"
                            >
                                <div className="relative h-[136px] sm:h-[180px] bg-[#F3F6F1] overflow-hidden">
                                    <Image
                                        src={barang.gambar}
                                        alt={barang.nama}
                                        fill
                                        sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
                                        className={`object-contain p-2.5 sm:p-3 transition-transform duration-300 ${!isHabis ? "group-hover:scale-[1.03]" : ""}`}
                                    />
                                    <div className="absolute left-2 top-2 max-w-[calc(100%-56px)] sm:left-3 sm:top-3">
                                        <span className="block truncate rounded-full bg-white/92 backdrop-blur px-2 py-0.5 sm:px-2.5 sm:py-1 font-dmsans text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.06em] text-[#4F6656] shadow-sm">
                                            {barang.kategori}
                                        </span>
                                    </div>
                                    {isSelected && !isHabis && (
                                        <div className="absolute right-2 top-2 sm:right-3 sm:top-3 rounded-full bg-[#286044] px-2 py-0.5 sm:px-2.5 sm:py-1 font-dmsans text-[10px] sm:text-[11px] font-semibold text-white shadow">
                                            {jumlah}x<span className="hidden sm:inline"> dipilih</span>
                                        </div>
                                    )}
                                    {isHabis && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-[#233D31]/10">
                                            <span className="rounded-full bg-white/95 px-3 py-1 font-dmsans text-[11px] font-semibold text-[#737A70] shadow-sm">
                                                Stok habis
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="px-3 pt-3 sm:px-4 sm:pt-4">
                                    <h3 className="font-dmsans text-[13px] sm:text-[15px] font-semibold leading-snug text-[#233D31] line-clamp-2 min-h-[36px] sm:min-h-[40px]">
                                        {barang.nama}
                                    </h3>
                                    <p className="mt-1.5 font-dmsans text-[14px] sm:text-[16px] font-bold text-[#286044]">
                                        {formatRupiah(barang.harga)}
                                    </p>
                                </div>
                            </button>

                            <div className="mt-auto flex flex-col gap-2 p-3 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:p-4 sm:pt-3">
                                <span
                                    className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 font-dmsans text-[11px] font-medium ${
                                        isHabis
                                            ? "bg-red-50 text-red-600"
                                            : stokMenipis
                                              ? "bg-amber-50 text-amber-700"
                                              : "bg-[#F1F6EF] text-[#5E7264]"
                                    }`}
                                >
                                    {isHabis ? "Habis" : `Stok ${barang.stok}`}
                                </span>
                                <div className="flex w-full items-center justify-between gap-1 rounded-full border border-[#E3EADF] bg-[#FBFCFA] p-1 sm:w-auto sm:justify-center">
                                    <button
                                        type="button"
                                        onClick={() => onQuantityChange(barang.id, -1)}
                                        disabled={jumlah === 0}
                                        aria-label={`Kurangi ${barang.nama}`}
                                        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white text-[#286044] border border-[#DCE6D7] transition hover:bg-[#EEF4EA] disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:h-3.5 [&_svg]:w-3.5 sm:[&_svg]:h-4 sm:[&_svg]:w-4"
                                    >
                                        <MinusIcon />
                                    </button>
                                    <span className="min-w-[20px] text-center font-dmsans text-[13px] sm:text-[14px] font-bold text-[#233D31]">
                                        {jumlah}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => onQuantityChange(barang.id, 1)}
                                        disabled={jumlah >= barang.stok}
                                        aria-label={`Tambah ${barang.nama}`}
                                        className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-[#286044] text-white transition hover:bg-[#214B36] disabled:cursor-not-allowed disabled:bg-gray-300 [&_svg]:h-3.5 [&_svg]:w-3.5 sm:[&_svg]:h-4 sm:[&_svg]:w-4"
                                    >
                                        <PlusIcon className="text-white" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            <nav
                aria-label="Navigasi halaman katalog barang"
                className="flex items-center justify-between gap-2"
            >
                <button
                    type="button"
                    onClick={() => setHalamanAktif((halaman) => Math.max(1, halaman - 1))}
                    disabled={halamanSaatIni === 1}
                    className="rounded-full border border-green-800 px-3 py-1.5 sm:px-4 sm:py-2 font-dmsans text-[11px] sm:text-[12px] text-green-800 transition hover:bg-green-800 hover:text-white disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:hover:bg-gray-100 disabled:hover:text-gray-400"
                >
                    Sebelumnya
                </button>
                <p aria-live="polite" className="font-dmsans text-[11px] sm:text-[12px] text-[#737A70] whitespace-nowrap">
                    <span className="sm:hidden">{halamanSaatIni} / {totalHalaman}</span>
                    <span className="hidden sm:inline">Halaman {halamanSaatIni} dari {totalHalaman}</span>
                </p>
                <button
                    type="button"
                    onClick={() =>
                        setHalamanAktif((halaman) => Math.min(totalHalaman, halaman + 1))
                    }
                    disabled={halamanSaatIni === totalHalaman}
                    className="rounded-full border border-green-800 px-3 py-1.5 sm:px-4 sm:py-2 font-dmsans text-[11px] sm:text-[12px] text-green-800 transition hover:bg-green-800 hover:text-white disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 disabled:hover:bg-gray-100 disabled:hover:text-gray-400"
                >
                    Berikutnya
                </button>
            </nav>
        </div>
    )
}
