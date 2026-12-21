"use client"

import { useMemo, useState } from "react"

import AdminPagination from "@/app/admin/_components/AdminPagination"
import AdminSearchInput from "@/app/admin/_components/AdminSearchInput"
import { useAdminPage } from "@/app/admin/_components/useAdminPage"

import JadwalTable from "./JadwalTable"

type BookingRow = {
  idBooking: number
  bookingCode: string
  jadwal: string
  status: string
  pelanggan: { nama: string } | null
  detailBooking: Array<{
    kucing: { nama: string } | null
    grooming: { jenis: string } | null
  }>
}

export default function JadwalTableClient({
  bookings,
  bookingData,
  closedDates,
  today,
}: {
  bookings: unknown[]
  bookingData: BookingRow[]
  closedDates: Record<string, string>
  today: string
}) {
  const [search, setSearch] = useState("")

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return bookingData
    return bookingData.filter((item) =>
      [
        item.bookingCode,
        item.pelanggan?.nama ?? "",
        item.jadwal,
        item.status,
        ...item.detailBooking.map((detail) => detail.kucing?.nama ?? ""),
        ...item.detailBooking.map((detail) => detail.grooming?.jenis ?? ""),
      ]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    )
  }, [bookingData, search])

  const pagination = useAdminPage(filtered)

  function handleSearch(value: string) {
    setSearch(value)
    pagination.resetPage()
  }

  return (
    <div className="space-y-4">
      <JadwalTable
        bookings={bookings}
        bookingData={pagination.pageItems}
        closedDates={closedDates}
        today={today}
        searchNode={
          <AdminSearchInput
            value={search}
            onChange={handleSearch}
            placeholder="Cari kode, pelanggan, kucing, atau jadwal..."
            className="w-full sm:w-80"
          />
        }
      />

      <div className="rounded-2xl border border-[#E9E5D9] bg-white">
        <AdminPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalRows={filtered.length}
          label="jadwal"
          onPageChange={pagination.setPage}
        />
      </div>
    </div>
  )
}
