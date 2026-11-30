import { formatLongDate } from "@/app/appointment/_components/jadwal/calendar/utils"
import type { BookingLookupResult } from "@/app/lib/pengajuan/types"

interface BookingSummaryProps {
    booking: BookingLookupResult
    onChange: () => void
}

export default function BookingSummary({ booking, onChange }: BookingSummaryProps) {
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
                <span className="font-dmsans text-[12px] text-[#737A70]">
                    Atas nama
                </span>
                <span className="font-dmsans text-[13px] text-[#233D31]">
                    {booking.customerName}
                </span>
            </div>
            <div className="flex justify-between gap-4">
                <span className="font-dmsans text-[12px] text-[#737A70]">
                    Jadwal saat ini
                </span>
                <span className="font-dmsans text-[13px] font-bold text-[#233D31]">
                    {formatLongDate(booking.currentDate)}
                </span>
            </div>
            <div className="flex flex-col gap-1">
                <span className="font-dmsans text-[12px] text-[#737A70]">
                    Kucing
                </span>
                {booking.cats.map((cat, index) => (
                    <span
                        key={`${cat.name}-${index}`}
                        className="font-dmsans text-[13px] text-[#233D31]"
                    >
                        {cat.name} — {cat.service}
                    </span>
                ))}
            </div>
        </section>
    )
}
