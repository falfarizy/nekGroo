"use client"

import { useState } from "react"
import { AlertCircle, Ban, CalendarDays, CheckCircle2, ClipboardList, LoaderCircle, PawPrint, Search, XCircle } from "lucide-react"

import PaginationBar from "@/app/admin/dashboard/_components/PaginationBar"
import BookingDetailModal from "./BookingDetailModal"
import { formatDate, getBookingCode, getBookingPayment, toBookingDetailItem, type Booking } from "./bookingTypes"
import StatusBadge from "./BookingStatusBadge"

const PAGE_SIZE = 10

export default function BookingList({
  search,
  setSearch,
  fetchError,
  verificationError,
  fetching,
  filtered,
  bookings,
  setSelected,
  setError,
  onVerify,
  verifyingId
}: {
  search: string
  setSearch: (value: string) => void
  fetchError: string
  verificationError: string
  fetching: boolean
  filtered: Booking[]
  bookings: Booking[]
  setSelected: (booking: Booking | null) => void
  setError: (value: string) => void
  onVerify: (booking: Booking, action: "approve" | "reject") => void
  verifyingId: number | null
}) {
  const [currentPage, setCurrentPage] = useState(1)
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null)

  const totalItems = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const visibleBookings = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <>
      <section className="bg-white border border-[#E9E5D9] rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 sm:p-6 border-b border-[#E9E5D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif text-[#214B36]">
              Daftar Booking
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Daftar seluruh pemesanan pelanggan. Klik baris untuk melihat detail.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari kode, pelanggan, atau kucing..."
              className="w-full border border-[#E9E5D9] bg-[#FAFAF8] text-black rounded-xl pl-10 pr-4 py-3 outline-none text-sm focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
            />
          </div>
        </div>

        {fetchError && (
          <div className="p-5">
            <div className="flex gap-3 items-center rounded-xl bg-red-50 text-red-700 p-4 text-sm">
              <AlertCircle size={20} />
              <p>{fetchError}</p>
            </div>
          </div>
        )}

        {verificationError && (
          <div className="px-5 pb-5 sm:px-6">
            <div className="flex gap-3 items-center rounded-xl bg-red-50 text-red-700 p-4 text-sm">
              <AlertCircle size={20} />
              <p>{verificationError}</p>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F5EC] text-[#526D59]">
              <tr>
                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Kode Booking
                </th>

                <th className="px-5 py-4 font-medium">
                  Pelanggan
                </th>

                <th className="px-5 py-4 font-medium">
                  Kucing
                </th>

                <th className="px-5 py-4 font-medium">
                  Jadwal
                </th>

                <th className="px-5 py-4 font-medium">
                  Status
                </th>

                <th className="px-5 py-4 font-medium">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {fetching ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <LoaderCircle size={30} className="animate-spin text-[#78917C]" />
                      <p>Memuat data booking...</p>
                    </div>
                  </td>
                </tr>
              ) : visibleBookings.map(booking => (
                <tr
                  key={booking.idBooking}
                  onClick={() => setDetailBooking(booking)}
                  onKeyDown={event => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      setDetailBooking(booking)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Lihat detail ${getBookingCode(booking)}`}
                  className="cursor-pointer border-t border-[#F0EEE7] hover:bg-[#FAFAF8] focus:bg-[#F7F5EC] focus:outline-none transition-colors"
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-[#286044]">
                      {getBookingCode(booking)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-700">
                      {booking.pelanggan?.nama || "Pelanggan tidak tersedia"}
                    </div>

                    <div className="text-xs text-gray-400 mt-1">
                      {booking.pelanggan?.email || "-"}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {booking.detailBooking?.length ? (
                        booking.detailBooking.map((item, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1.5 text-gray-600"
                          >
                            <PawPrint size={14} className="text-[#78917C]" />
                            {item.kucing?.nama || "-"}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={15} className="text-[#78917C]" />
                      {formatDate(booking.jadwal)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={booking.status} />
                  </td>

                  <td className="px-5 py-4">
                    {(() => {
                      const payment = getBookingPayment(booking)
                      const isVerifying = verifyingId === booking.idBooking

                      if (
                        booking.status === "pending" &&
                        payment?.status === "waiting_verification"
                      ) {
                        return (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={event => {
                                event.stopPropagation()
                                onVerify(booking, "approve")
                              }}
                              disabled={isVerifying}
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-green-700 bg-green-50 hover:bg-green-100 transition text-xs font-medium disabled:opacity-50"
                            >
                              <CheckCircle2 size={15} />
                              Verifikasi
                            </button>

                            <button
                              type="button"
                              onClick={event => {
                                event.stopPropagation()
                                onVerify(booking, "reject")
                              }}
                              disabled={isVerifying}
                              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition text-xs font-medium disabled:opacity-50"
                            >
                              <XCircle size={15} />
                              Tolak
                            </button>
                          </div>
                        )
                      }

                      if (booking.status === "scheduled") {
                        return (
                          <button
                            type="button"
                            onClick={event => {
                              event.stopPropagation()
                              setSelected(booking)
                              setError("")
                            }}
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition text-xs font-medium"
                          >
                            <Ban size={15} />
                            Batalkan
                          </button>
                        )
                      }

                      return (
                        <span className="text-gray-300 text-xs">
                          {booking.status === "pending" && payment?.status === "unpaid"
                            ? "Menunggu pembayaran"
                            : "Tidak tersedia"}
                        </span>
                      )
                    })()}
                  </td>
                </tr>
              ))}

              {!fetching && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-[#F7F5EC] flex items-center justify-center">
                        <ClipboardList size={25} className="text-[#78917C]" />
                      </div>

                      <p className="font-medium text-gray-600">
                        Booking tidak ditemukan
                      </p>

                      <p className="text-sm text-gray-400">
                        Tidak ada data yang cocok dengan pencarian.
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
          itemLabel="booking"
        />

        <div className="px-5 py-4 border-t border-[#E9E5D9] bg-[#FAFAF8]">
          <p className="text-xs text-gray-400">
            Menampilkan {filtered.length} dari {bookings.length} booking
          </p>
        </div>
      </section>

      {detailBooking && (
        <BookingDetailModal
          booking={toBookingDetailItem(detailBooking)}
          onClose={() => setDetailBooking(null)}
        />
      )}
    </>
  )
}
