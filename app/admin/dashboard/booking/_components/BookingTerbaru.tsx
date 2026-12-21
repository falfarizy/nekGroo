"use client"

import { useMemo, useState } from "react"

import AdminPagination from "@/app/admin/_components/AdminPagination"
import { useAdminPage } from "@/app/admin/_components/useAdminPage"
import BookingDetailModal from "@/app/admin/dashboard/booking/_components/BookingDetailModal"
import BookingTable from "@/app/admin/dashboard/booking/_components/BookingTable"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingTerbaru({
  bookings,
  search = "",
}: {
  bookings: BookingTerbaruItem[]
  search?: string
}) {
  const [selected, setSelected] = useState<BookingTerbaruItem | null>(null)

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return bookings
    return bookings.filter((item) =>
      [
        item.bookingCode,
        item.jadwal,
        item.status,
        item.pelanggan?.nama ?? "",
        item.pelanggan?.phone ?? "",
        ...item.detailBooking.map((detail) => detail.kucing?.nama ?? ""),
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    )
  }, [bookings, search])

  const pagination = useAdminPage(filtered)

  return (
    <div className="space-y-4">
      <BookingTable bookings={pagination.pageItems} onSelect={setSelected} />

      <div className="rounded-2xl border border-[#E9E5D9] bg-white">
        <AdminPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalRows={filtered.length}
          label="booking"
          onPageChange={pagination.setPage}
        />
      </div>

      {selected && (
        <BookingDetailModal
          booking={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
