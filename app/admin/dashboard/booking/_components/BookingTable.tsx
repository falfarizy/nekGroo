"use client"

import { ChevronRight, ClipboardList, PawPrint } from "lucide-react"

import StatusBadge from "@/app/admin/dashboard/booking/_components/StatusBadge"
import { formatShortDate } from "@/app/admin/dashboard/booking/_components/format"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingTable({
  bookings,
  onSelect
}: {
  bookings: BookingTerbaruItem[]
  onSelect: (booking: BookingTerbaruItem) => void
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-[#F7F5EC] text-[#526D59]">
          <tr>
            <th className="whitespace-nowrap px-5 py-4 font-medium">
              Kode Booking
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-medium">
              Pelanggan
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-medium">
              Kucing
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-medium">
              Jadwal
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-medium">
              Status
            </th>
            <th className="whitespace-nowrap px-5 py-4 font-medium">
              Detail
            </th>
          </tr>
        </thead>

        <tbody>
          {bookings.map(booking => (
            <tr
              key={booking.idBooking}
              onClick={() => onSelect(booking)}
              onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  onSelect(booking)
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Lihat detail ${booking.bookingCode}`}
              className="cursor-pointer border-t border-[#F1EEE6] transition-colors hover:bg-[#FAFAF7] focus:bg-[#F7F5EC] focus:outline-none"
            >
              <td className="px-5 py-4">
                <span className="font-medium text-[#286044]">
                  {booking.bookingCode}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="font-medium text-[#34483A]">
                  {booking.pelanggan?.nama ?? "Pelanggan tidak ditemukan"}
                </div>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-2 text-[#526D59]">
                  <PawPrint
                    size={15}
                    className="shrink-0 text-[#78917C]"
                  />
                  <span>
                    {booking.detailBooking
                      .map(detail => detail.kucing?.nama)
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </span>
                </div>
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-[#647166]">
                {formatShortDate(booking.jadwal)}
              </td>

              <td className="px-5 py-4">
                <StatusBadge status={booking.status} />
              </td>

              <td className="px-5 py-4">
                <button
                  type="button"
                  onClick={event => {
                    event.stopPropagation()
                    onSelect(booking)
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#286044] hover:underline"
                >
                  Lihat detail
                  <ChevronRight size={14} />
                </button>
              </td>
            </tr>
          ))}

          {bookings.length === 0 && (
            <tr>
              <td colSpan={6} className="px-5 py-12 text-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="rounded-2xl bg-[#F7F5EC] p-4">
                    <ClipboardList
                      size={28}
                      className="text-[#78917C]"
                    />
                  </div>
                  <p className="font-medium text-[#526D59]">
                    Belum ada data booking
                  </p>
                  <p className="text-sm text-[#929B92]">
                    Pemesanan pelanggan akan tampil di sini.
                  </p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
