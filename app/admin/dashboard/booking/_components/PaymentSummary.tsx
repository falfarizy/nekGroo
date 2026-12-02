"use client"

import { CheckCircle2, Clock3, Receipt, XCircle } from "lucide-react"

import { formatRupiah } from "@/app/admin/dashboard/booking/_components/format"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function PaymentSummary({
  payment
}: {
  payment: NonNullable<BookingTerbaruItem["pembayaran"]>
}) {
  const paymentStatus = payment.status === "Paid"
    ? { label: "Lunas", icon: CheckCircle2, className: "text-green-700" }
    : payment.status === "waiting_verification"
      ? { label: "Menunggu verifikasi", icon: Clock3, className: "text-amber-700" }
      : payment.status === "rejected"
        ? { label: "Ditolak", icon: XCircle, className: "text-red-700" }
        : { label: "Belum dibayar", icon: XCircle, className: "text-amber-700" }

  const StatusIcon = paymentStatus.icon

  return (
    <section className="rounded-xl border border-[#EEECE5] p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#214B36]">
        <Receipt size={17} className="text-[#78917C]" />
        Pembayaran
      </h3>
      <div className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between gap-4 text-gray-500">
          <span>Total layanan + jastip</span>
          <span>{formatRupiah(payment.totalHarga)}</span>
        </div>
        <div className="flex justify-between gap-4 text-gray-500">
          <span>Diskon</span>
          <span>-{formatRupiah(payment.jumlahDiskon ?? 0)}</span>
        </div>
        <div className="flex justify-between gap-4 border-t border-[#F1EEE6] pt-2 font-medium text-[#214B36]">
          <span>Total setelah diskon</span>
          <span>{formatRupiah(payment.hargaSetelahDiskon)}</span>
        </div>
        <div className="flex justify-between gap-4 text-xs text-gray-400">
          <span>Metode: {payment.metodePembayaran}</span>
          <span className={paymentStatus.className}>
            <span className="inline-flex items-center gap-1">
              <StatusIcon size={13} /> {paymentStatus.label}
            </span>
          </span>
        </div>
      </div>
    </section>
  )
}
