"use client"

import { useState } from "react"
import { ArrowUpRight, ClipboardList } from "lucide-react"

import AdminSearchInput from "@/app/admin/_components/AdminSearchInput"
import AdminTableHeader from "@/app/admin/_components/AdminTableHeader"
import BookingTerbaru from "@/app/admin/dashboard/booking/_components/BookingTerbaru"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingTerbaruSection({
  bookings,
}: {
  bookings: BookingTerbaruItem[]
}) {
  const [search, setSearch] = useState("")

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E9E5D9] bg-white">
      <AdminTableHeader
        title="Booking Terbaru"
        description="Ringkasan sepuluh pemesanan terbaru."
      >
        <div className="flex items-center gap-2 text-sm text-[#78917C]">
          <ClipboardList size={16} />
          <span>{bookings.length} data</span>
        </div>

        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari kode, pelanggan, atau kucing..."
          className="w-full sm:w-80"
        />
      </AdminTableHeader>

      {/* key bikin pagination balik ke halaman 1 tiap kali search berubah. */}
      <BookingTerbaru key={search} bookings={bookings} search={search} />

      <div className="flex items-center justify-between gap-3 border-t border-[#EEECE5] bg-[#FCFBF8] p-5">
        <p className="text-xs text-[#929B92]">
          Data diambil langsung dari database.
        </p>

        <div className="flex items-center gap-1 text-[#78917C]">
          <ArrowUpRight size={16} />
          <span className="text-xs font-medium">NekGroo Admin</span>
        </div>
      </div>
    </section>
  )
}
