"use client"

import { useState } from "react"

import PaginationBar from "@/app/admin/dashboard/_components/PaginationBar"
import BookingDetailModal from "@/app/admin/dashboard/booking/_components/BookingDetailModal"
import BookingTable from "@/app/admin/dashboard/booking/_components/BookingTable"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingTerbaru({
  bookings,
  pageSize
}: {
  bookings: BookingTerbaruItem[]
  pageSize?: number
}) {
  const [selected, setSelected] = useState<BookingTerbaruItem | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  const totalItems = bookings.length
  const totalPages = pageSize ? Math.max(1, Math.ceil(totalItems / pageSize)) : 1
  const safePage = Math.min(currentPage, totalPages)

  const visibleBookings = pageSize
    ? bookings.slice((safePage - 1) * pageSize, safePage * pageSize)
    : bookings

  return (
    <>
      <BookingTable bookings={visibleBookings} onSelect={setSelected} />

      {pageSize && (
        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      )}

      {selected && (
        <BookingDetailModal
          booking={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
