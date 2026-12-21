"use client"

import { useState } from "react"
import { ArrowUpRight, CalendarCheck2, CalendarDays, ChevronRight, PawPrint, Scissors } from "lucide-react"

import PaginationBar from "@/app/admin/dashboard/_components/PaginationBar"
import BookingDetailModal from "@/app/admin/dashboard/booking/_components/BookingDetailModal"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"
import { formatDate } from "./jadwalUtils"
import StatusBadge from "./JadwalStatusBadge"

const PAGE_SIZE = 10

export default function JadwalTable({
  bookings,
  bookingData,
  closedDates,
  today
}: {
  bookings: unknown[]
  bookingData: BookingTerbaruItem[]
  closedDates: Record<string, string>
  today: string
}) {
  const [selected, setSelected] = useState<BookingTerbaruItem | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  const totalItems = bookingData.length
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const visibleData = bookingData.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <>
      <section className="bg-white rounded-2xl border border-[#E9E5D9] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-6 border-b border-[#EEECE5]">
          <div>
            <h2 className="text-xl font-serif text-[#214B36]">
              Daftar Jadwal
            </h2>

            <p className="text-sm text-[#929B92] mt-1">
              Seluruh pemesanan yang masih berstatus terjadwal. Klik baris untuk melihat detail.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#78917C]">
            <CalendarCheck2 size={16} />
            <span>{bookings.length} booking aktif</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F5EC] text-[#526D59]">
              <tr>
                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Kode Booking
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Pelanggan
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Kucing
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Layanan
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Jadwal
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Status
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Detail
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleData.map(item => (
                <tr
                  key={item.idBooking}
                  onClick={() => setSelected(item)}
                  onKeyDown={event => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      setSelected(item)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Lihat detail ${item.bookingCode}`}
                  className={`cursor-pointer border-t border-[#F1EEE6] transition-colors hover:bg-[#FAFAF7] focus:bg-[#F7F5EC] focus:outline-none ${
                    closedDates[item.jadwal]
                      ? "bg-amber-50"
                      : item.jadwal === today
                        ? "bg-[#FCFBF5]"
                        : ""
                  }`}
                >
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-[#286044]">
                        {item.bookingCode}
                      </span>

                      {item.jadwal === today && (
                        <span className="text-[10px] uppercase tracking-wide text-[#A47743] font-semibold">
                          Hari ini
                        </span>
                      )}

                      {closedDates[item.jadwal] && (
                        <span
                          title={closedDates[item.jadwal]}
                          className="text-[10px] uppercase tracking-wide text-amber-700 font-semibold"
                        >
                          Toko tutup
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-medium text-[#34483A]">
                      {item.pelanggan?.nama ?? "Pelanggan tidak ditemukan"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2 text-[#526D59]">
                      <PawPrint
                        size={16}
                        className="text-[#78917C] shrink-0 mt-0.5"
                      />

                      <span>
                        {item.detailBooking
                          .map(detail => detail.kucing?.nama)
                          .filter(Boolean)
                          .join(", ") || "-"}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2 text-[#526D59]">
                      <Scissors
                        size={16}
                        className="text-[#78917C] shrink-0 mt-0.5"
                      />

                      <span>
                        {item.detailBooking
                          .map(detail => detail.grooming?.jenis)
                          .filter(Boolean)
                          .join(", ") || "-"}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-[#647166]">
                      <CalendarDays
                        size={15}
                        className="text-[#78917C]"
                      />

                      {formatDate(item.jadwal)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={event => {
                        event.stopPropagation()
                        setSelected(item)
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#286044] hover:underline"
                    >
                      Lihat detail
                      <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}

              {bookingData.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="bg-[#F7F5EC] p-4 rounded-2xl">
                        <CalendarDays
                          size={28}
                          className="text-[#78917C]"
                        />
                      </div>

                      <p className="font-medium text-[#526D59]">
                        Belum ada jadwal grooming
                      </p>

                      <p className="text-sm text-[#929B92]">
                        Jadwal booking pelanggan akan tampil di sini.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
          itemLabel="jadwal"
        />

        <div className="flex items-center justify-between gap-3 p-5 border-t border-[#EEECE5] bg-[#FCFBF8]">
          <p className="text-xs text-[#929B92]">
            Data jadwal diambil langsung dari database.
          </p>

          <div className="flex items-center gap-1 text-[#78917C]">
            <ArrowUpRight size={16} />
            <span className="text-xs font-medium">
              NekGroo Admin
            </span>
          </div>
        </div>
      </section>

      {selected && (
        <BookingDetailModal
          booking={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
