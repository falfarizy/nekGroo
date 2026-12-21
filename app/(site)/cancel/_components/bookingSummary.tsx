"use client"

import { useState } from "react"

import { formatLongDate } from "@/app/(site)/appointment/_components/jadwal/calendar/utils"
import type { BookingLookupResult } from "@/app/lib/pengajuan/types"

interface BookingSummaryProps {
    booking: BookingLookupResult
    onChange: () => void
}

export default function BookingSummary({ booking, onChange }: BookingSummaryProps) {
    const isCanceled = booking.bookingStatus === "canceled"
    const lastRequest = booking.lastRequest
    const [copiedCode, setCopiedCode] = useState<string | null>(null)

    async function handleCopy(code: string) {
        try {
            await navigator.clipboard.writeText(code)
            setCopiedCode(code)
            setTimeout(() => setCopiedCode((current) => (current === code ? null : current)), 1800)
        } catch {
            // Fallback for environments where Clipboard API is unavailable.
            const textarea = document.createElement("textarea")
            textarea.value = code
            textarea.style.position = "fixed"
            textarea.style.opacity = "0"
            document.body.appendChild(textarea)
            textarea.select()
            document.execCommand("copy")
            document.body.removeChild(textarea)
            setCopiedCode(code)
            setTimeout(() => setCopiedCode((current) => (current === code ? null : current)), 1800)
        }
    }

    return (
        <section className="flex flex-col gap-3 rounded-[18px] bg-white px-6 py-6">
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-fraunces text-[22px] text-[#233D31]">
                    Booking #{booking.idBooking}
                </h2>
                <button
                    type="button"
                    onClick={onChange}
                    className="font-dmsans text-[12px] text-green-800 underline"
                >
                    Ganti booking
                </button>
            </div>
            <div className="flex justify-between gap-4">
                <span className="font-dmsans text-[12px] text-[#737A70]">Status booking</span>
                <span
                    className={`font-dmsans text-[13px] font-bold ${
                        isCanceled ? "text-red-700" : "text-green-800"
                    }`}
                >
                    {isCanceled ? "Dibatalkan" : "Terjadwal"}
                </span>
            </div>
            <div className="flex justify-between gap-4">
                <span className="font-dmsans text-[12px] text-[#737A70]">Atas nama</span>
                <span className="font-dmsans text-[13px] text-[#233D31]">
                    {booking.customerName}
                </span>
            </div>
            <div className="flex justify-between gap-4">
                <span className="font-dmsans text-[12px] text-[#737A70]">Jadwal saat ini</span>
                <span className="font-dmsans text-[13px] font-bold text-[#233D31]">
                    {formatLongDate(booking.currentDate)}
                </span>
            </div>
            <div className="flex flex-col gap-1">
                <span className="font-dmsans text-[12px] text-[#737A70]">Kucing</span>
                {booking.cats.map((cat, index) => (
                    <span
                        key={`${cat.name}-${index}`}
                        className="font-dmsans text-[13px] text-[#233D31]"
                    >
                        {cat.name} — {cat.service}
                    </span>
                ))}
            </div>
            {(booking.loyaltyVouchers?.length ?? 0) > 0 && (
                <div className="flex flex-col gap-3 rounded-[12px] border border-emerald-200 bg-emerald-50 px-4 py-4">
                    <div className="flex flex-col gap-1">
                        <p className="font-dmsans text-[13px] font-bold text-emerald-900">
                            Selamat! Voucher loyalty tersedia
                        </p>
                        <p className="font-dmsans text-[12px] leading-5 text-emerald-800">
                            Kucing ini sudah mencapai grooming ke-10. Simpan kode voucher berikut untuk dipakai saat booking grooming berikutnya.
                        </p>
                    </div>
                    {booking.loyaltyVouchers.map((voucher) => (
                        <div
                            key={`${voucher.catName}-${voucher.kodeVoucher}`}
                            className="flex items-center justify-between gap-3 rounded-[10px] bg-white px-3 py-3"
                        >
                            <div className="min-w-0">
                                <p className="font-dmsans text-[11px] text-[#737A70]">
                                    {voucher.catName} • grooming ke-{voucher.visitCount}
                                </p>
                                <p className="font-mono text-[13px] font-bold break-all text-[#233D31]">
                                    {voucher.kodeVoucher}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => void handleCopy(voucher.kodeVoucher)}
                                className="shrink-0 rounded-full border border-green-800 px-3 py-2 font-dmsans text-[11px] font-bold text-green-800 hover:bg-green-800 hover:text-white"
                            >
                                {copiedCode === voucher.kodeVoucher ? "Tersalin" : "Salin kode"}
                            </button>
                        </div>
                    ))}
                    <p className="font-dmsans text-[11px] text-emerald-800">
                        Diskon 100% berlaku untuk layanan grooming (tidak termasuk jastip/ongkir).
                    </p>
                </div>
            )}

            {lastRequest && !booking.pendingRequest && (
                <p className="rounded-[10px] bg-[#F5F5F0] px-4 py-3 font-dmsans text-[12px] leading-5 text-[#737A70]">
                    Pengajuan {lastRequest.jenis === "reschedule" ? "ubah jadwal" : "pembatalan"}{" "}
                    terakhir{" "}
                    <strong className="text-[#233D31]">
                        {lastRequest.status === "disetujui" ? "disetujui" : "ditolak"}
                    </strong>
                    {lastRequest.jenis === "reschedule" && lastRequest.tanggalReschedule
                        ? ` (${formatLongDate(lastRequest.tanggalReschedule)})`
                        : ""}
                    .
                </p>
            )}
        </section>
    )
}
