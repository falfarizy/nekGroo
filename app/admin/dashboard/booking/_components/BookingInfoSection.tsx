"use client"

import { CalendarDays, ClipboardList, Mail, MapPin, Phone, User } from "lucide-react"

import DetailRow from "@/app/admin/dashboard/booking/_components/DetailRow"
import { formatDate } from "@/app/admin/dashboard/booking/_components/format"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function BookingInfoSection({
  booking
}: {
  booking: BookingTerbaruItem
}) {
  return (
    <>
      <section className="grid grid-cols-1 gap-4 rounded-xl bg-[#F7F5EC] p-4 sm:grid-cols-2">
        <DetailRow
          icon={CalendarDays}
          label="Tanggal booking"
          value={formatDate(booking.jadwal)}
        />
        <DetailRow
          icon={ClipboardList}
          label="Slot"
          value={`Slot ${booking.slot}`}
        />
        <DetailRow
          icon={User}
          label="Pelanggan"
          value={booking.pelanggan?.nama ?? "-"}
        />
        <DetailRow
          icon={Phone}
          label="Nomor telepon"
          value={booking.pelanggan?.phone ?? "-"}
        />
        {booking.pelanggan?.email && (
          <DetailRow
            icon={Mail}
            label="Email"
            value={booking.pelanggan.email}
          />
        )}
        {booking.pelanggan && (
          <DetailRow
            icon={MapPin}
            label="Alamat"
            value={booking.pelanggan.alamat}
          />
        )}
      </section>

      {booking.isReschedule && (
        <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-medium">Booking ini pernah dijadwalkan ulang.</p>
          {booking.alasanReschedule && (
            <p className="mt-1 text-xs">
              Alasan: {booking.alasanReschedule}
            </p>
          )}
        </div>
      )}
    </>
  )
}
