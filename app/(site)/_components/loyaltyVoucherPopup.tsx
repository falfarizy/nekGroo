"use client"

import { useState } from "react"
import type { LoyaltyVoucherNotice } from "@/app/lib/pengajuan/types"

export default function LoyaltyVoucherPopup({
  vouchers,
  onClose,
}: {
  vouchers: LoyaltyVoucherNotice[]
  onClose: () => void
}) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  async function handleCopy(code: string) {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const textarea = document.createElement("textarea")
      textarea.value = code
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
    }
    setCopiedCode(code)
    setTimeout(() => setCopiedCode((current) => (current === code ? null : current)), 1800)
  }

  if (vouchers.length === 0) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Notifikasi voucher loyalty"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-2">
          <p className="font-dmsans text-xs font-medium tracking-[0.15em] text-green-700">
            SELAMAT
          </p>
          <h2 className="font-fraunces text-[26px] leading-8 text-[#233D31]">
            Voucher loyalty kamu sudah aktif!
          </h2>
          <p className="font-dmsans text-[13px] leading-6 text-[#737A70]">
            Kucing kamu sudah mencapai grooming ke-10. Ini kode voucher diskon 100% untuk layanan grooming (tidak termasuk jastip/ongkir).
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {vouchers.map((v) => (
            <div
              key={`${v.catName}-${v.kodeVoucher}`}
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
            >
              <p className="font-dmsans text-[11px] text-emerald-800">
                {v.catName} - grooming ke-{v.visitCount}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="font-mono text-[15px] font-bold break-all text-[#233D31]">
                  {v.kodeVoucher}
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopy(v.kodeVoucher)}
                  className="shrink-0 rounded-full bg-green-800 px-3 py-2 font-dmsans text-[11px] font-bold text-white hover:bg-green-900"
                >
                  {copiedCode === v.kodeVoucher ? "Tersalin" : "Salin kode"}
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-[46px] w-full rounded-full border-2 border-green-800 font-dmsans text-[14px] font-bold text-green-800 hover:bg-green-800 hover:text-white"
        >
          Tutup
        </button>
      </div>
    </div>
  )
}
