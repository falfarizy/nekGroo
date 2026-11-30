"use client"

import { X } from "lucide-react"

import BookingInfoSection from "@/app/admin/dashboard/booking/_components/BookingInfoSection"
import CatServiceList from "@/app/admin/dashboard/booking/_components/CatServiceList"
import JastipList from "@/app/admin/dashboard/booking/_components/JastipList"
import PaymentSummary from "@/app/admin/dashboard/booking/_components/PaymentSummary"
import StatusBadge from "@/app/admin/dashboard/booking/_components/StatusBadge"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingDetailModal({
  booking,
  onClose
}: {
  booking: BookingTerbaruItem
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-booking-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EEECE5] p-6">
          <div>
            <p className="text-xs font-medium tracking-[0.15em] text-[#78917C]">
              RINCIAN BOOKING
            </p>
            <h2
              id="detail-booking-title"
              className="mt-2 font-serif text-2xl text-[#214B36]"
            >
              {booking.bookingCode}
            </h2>
            <div className="mt-3">
              <StatusBadge status={booking.status} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
            aria-label="Tutup rincian booking"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <BookingInfoSection booking={booking} />
          <CatServiceList details={booking.detailBooking} />
          <JastipList items={booking.jastip} />
          {booking.pembayaran && (
            <PaymentSummary
              payment={booking.pembayaran}
              bookingStatus={booking.status}
            />
          )}
        </div>

        <div className="flex justify-end border-t border-[#EEECE5] p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E9E5D9] px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
