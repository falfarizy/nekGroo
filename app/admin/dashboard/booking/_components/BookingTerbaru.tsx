"use client"

import { useState } from "react"

import BookingDetailModal from "@/app/admin/dashboard/booking/_components/BookingDetailModal"
import BookingTable from "@/app/admin/dashboard/booking/_components/BookingTable"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingTerbaru({
  bookings
}: {
  bookings: BookingTerbaruItem[]
}) {
  const [selected, setSelected] = useState<BookingTerbaruItem | null>(null)

  return (
    <>
      <BookingTable bookings={bookings} onSelect={setSelected} />

      {selected && (
        <BookingDetailModal
          booking={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
