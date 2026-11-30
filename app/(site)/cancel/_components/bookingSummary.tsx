import { formatLongDate } from "@/app/(site)/appointment/_components/jadwal/calendar/utils"
import type { BookingLookupResult } from "@/app/lib/pengajuan/types"

interface BookingSummaryProps {
    booking: BookingLookupResult
    onChange: () => void
}

export default function BookingSummary({ booking, onChange }: BookingSummaryProps) {
    const isCanceled = booking.bookingStatus === "canceled"
    const isExpired = booking.bookingStatus === "expired"
    const lastRequest = booking.lastRequest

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
                        isCanceled
                            ? "text-red-700"
                            : isExpired
                                ? "text-amber-700"
                                : "text-green-800"
                    }`}
                >
                    {isCanceled
                        ? "Dibatalkan"
                        : isExpired
                            ? "Kedaluwarsa"
                            : "Terjadwal"}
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
