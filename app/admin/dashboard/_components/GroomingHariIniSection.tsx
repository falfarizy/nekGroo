import { CalendarCheck2, Clock3 } from "lucide-react"

import BookingTerbaru from "@/app/admin/dashboard/booking/_components/BookingTerbaru"
import { formatShortDate } from "@/app/admin/dashboard/booking/_components/format"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function GroomingHariIniSection({
  today,
  bookings
}: {
  today: string
  bookings: BookingTerbaruItem[]
}) {
  return (
    <section className="bg-white rounded-2xl border border-[#E9E5D9] overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-6 border-b border-[#EEECE5]">
        <div>
          <h2 className="text-xl font-serif text-[#214B36]">
            Grooming Hari Ini
          </h2>

          <p className="text-sm text-[#929B92] mt-1">
            Daftar jadwal grooming untuk {formatShortDate(today)}.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm font-medium text-[#286044] bg-[#F1F6EF] px-3 py-1.5 rounded-full w-fit">
          <Clock3 size={15} />
          <span>{bookings.length} jadwal</span>
        </div>
      </div>

      {bookings.length > 0 ? (
        <BookingTerbaru bookings={bookings} />
      ) : (
        <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
          <div className="rounded-2xl bg-[#F7F5EC] p-3.5">
            <CalendarCheck2 size={24} className="text-[#78917C]" />
          </div>
          <p className="font-medium text-[#526D59]">
            Belum ada grooming hari ini
          </p>
          <p className="text-sm text-[#929B92]">
            Jadwal grooming yang masuk untuk tanggal {formatShortDate(today)} akan tampil di sini.
          </p>
        </div>
      )}
    </section>
  )
}
