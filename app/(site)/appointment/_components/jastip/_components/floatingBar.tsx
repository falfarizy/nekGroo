"use client"

import { useState } from "react"
import { formatRupiah, type RingkasanJastip } from "./listBarang"

export default function FloatingBar({ ringkasan }: { ringkasan: RingkasanJastip }) {
    const [isOpen, setIsOpen] = useState(false)
    const { pesanan, totalBarang, totalHarga } = ringkasan

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-[84px] sm:bottom-[100px] z-50 flex justify-center px-3 sm:px-6">
            <div className="pointer-events-auto w-full max-w-lg">
                <div
                    id="rincian-titipan"
                    aria-hidden={!isOpen}
                    className={`overflow-hidden rounded-t-2xl border border-b-0 border-[#DCE6D7] bg-white/95 backdrop-blur shadow-2xl shadow-[#233D31]/10 transition-all duration-300 ease-out ${
                        isOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0 border-transparent"
                    }`}
                >
                    <div className="max-h-80 overflow-y-auto px-3.5 py-3.5 sm:px-5 sm:py-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <h2 className="font-fraunces text-[18px] text-[#233D31]">Rincian Titipan</h2>
                            <span className="rounded-full bg-[#F1F6EF] px-2.5 py-1 font-dmsans text-[11px] font-medium text-[#5E7264]">
                                {totalBarang} barang
                            </span>
                        </div>

                        {pesanan.length === 0 ? (
                            <p className="font-dmsans text-[13px] text-[#737A70] py-2">
                                Belum ada barang yang dipilih.
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-2">
                                {pesanan.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-start justify-between gap-3 rounded-xl bg-[#FAFCF9] px-3 py-2.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-dmsans text-[13px] font-semibold text-[#233D31] line-clamp-1">
                                                {item.nama}
                                            </p>
                                            <p className="font-dmsans text-[12px] text-[#737A70]">
                                                {item.jumlah} x {formatRupiah(item.harga)}
                                            </p>
                                        </div>
                                        <span className="shrink-0 font-dmsans text-[13px] font-bold text-[#286044]">
                                            {formatRupiah(item.subtotal)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setIsOpen((prev) => !prev)}
                    aria-expanded={isOpen}
                    aria-controls="rincian-titipan"
                    className={`flex w-full items-center justify-between gap-2 sm:gap-3 ${isOpen ? "rounded-b-2xl" : "rounded-2xl"} bg-[#286044] px-3.5 py-3 sm:px-5 sm:py-4 text-white shadow-2xl shadow-[#286044]/25 transition hover:bg-[#214B36]`}
                >
                    <span className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true">
                                <path d="M6 8h12l1 12H5L6 8Z" strokeLinejoin="round" />
                                <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
                            </svg>
                        </span>
                        <span className="min-w-0 text-left">
                            <span className="block font-dmsans text-[10px] sm:text-[11px] text-white/75">Total titipan</span>
                            <span className="block truncate font-dmsans text-[12px] sm:text-[13px] font-medium">{totalBarang} barang dipilih</span>
                        </span>
                    </span>

                    <span className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <span className="font-dmsans text-[15px] sm:text-[17px] font-bold whitespace-nowrap">{formatRupiah(totalHarga)}</span>
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            className={`h-4 w-4 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                            aria-hidden="true"
                        >
                            <path d="m6 15 6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </span>
                </button>
            </div>
        </div>
    )
}
