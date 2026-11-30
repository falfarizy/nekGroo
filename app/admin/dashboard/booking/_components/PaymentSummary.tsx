"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Receipt, XCircle } from "lucide-react"

import { formatRupiah } from "@/app/admin/dashboard/booking/_components/format"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function PaymentSummary({
  payment,
  bookingStatus
}: {
  payment: NonNullable<BookingTerbaruItem["pembayaran"]>
  bookingStatus: BookingTerbaruItem["status"]
}) {
  const router = useRouter()
  const [paymentStatus, setPaymentStatus] = useState(payment.status)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const isPaid = paymentStatus === "Paid"
  const canMarkPaid = !isPaid && bookingStatus === "scheduled"

  async function handleMarkPaid() {
    setBusy(true)
    setError("")

    try {
      if (
        payment.batasPembayaran &&
        new Date(payment.batasPembayaran).getTime() < Date.now()
      ) {
        throw new Error("Batas pembayaran sudah terlewat")
      }

      const response = await fetch("/api/admin/pembayaran", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idPembayaran: payment.idPembayaran })
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Gagal menandai pembayaran")
      }

      setPaymentStatus("Paid")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menandai pembayaran")
    } finally {
      setBusy(false)
    }
  }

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
          <span className={isPaid ? "text-green-700" : "text-amber-700"}>
            {isPaid ? (
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 size={13} /> Lunas
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <XCircle size={13} /> Belum dibayar
              </span>
            )}
          </span>
        </div>
        {payment.batasPembayaran && !isPaid && (
          <div className="flex justify-between gap-4 text-xs text-gray-400">
            <span>Batas pembayaran</span>
            <span>
              {new Date(payment.batasPembayaran).toLocaleString("id-ID", {
                timeZone: "Asia/Jakarta"
              })}
            </span>
          </div>
        )}
      </div>

      {canMarkPaid && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          {error && <span className="text-xs text-red-600">{error}</span>}
          <button
            type="button"
            onClick={handleMarkPaid}
            disabled={busy}
            className="rounded-lg bg-[#214B36] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#183d2a] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Memproses..." : "Tandai lunas"}
          </button>
        </div>
      )}
    </section>
  )
}
