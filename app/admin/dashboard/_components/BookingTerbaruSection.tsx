import { ArrowUpRight, ClipboardList } from "lucide-react"

import BookingTerbaru from "@/app/admin/dashboard/booking/_components/BookingTerbaru"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingTerbaruSection({
  bookings
}: {
  bookings: BookingTerbaruItem[]
}) {
  return (
    <section className="bg-white rounded-2xl border border-[#E9E5D9] overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-6 border-b border-[#EEECE5]">
        <div>
          <h2 className="text-xl font-serif text-[#214B36]">
            Semua Data Booking
          </h2>

          <p className="text-sm text-[#929B92] mt-1">
            Menampilkan seluruh data pemesanan yang tercatat.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-[#78917C]">
          <ClipboardList size={16} />
          <span>{bookings.length} data</span>
        </div>
      </div>

      <BookingTerbaru bookings={bookings} pageSize={10} />

      <div className="flex items-center justify-between gap-3 p-5 border-t border-[#EEECE5] bg-[#FCFBF8]">
        <p className="text-xs text-[#929B92]">
          Data diambil langsung dari database.
        </p>

        <div className="flex items-center gap-1 text-[#78917C]">
          <ArrowUpRight size={16} />
          <span className="text-xs font-medium">
            NekGroo Admin
          </span>
        </div>
      </div>
    </section>
  )
}
