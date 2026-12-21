"use client"

import { useEffect, useState } from "react"
import type { LoyaltyVoucherNotice } from "@/app/lib/pengajuan/types"

import LoyaltyVoucherPopup from "./loyaltyVoucherPopup"

// localStorage (bukan sessionStorage) supaya watch tetap ada bila user pindah tab
// atau menutup halaman QRIS sebelum admin memverifikasi.
const STORAGE_KEY = "nekgroo:voucher-watch"
const POLL_INTERVAL_MS = 4000
const MAX_WATCH_AGE_MS = 24 * 60 * 60 * 1000

interface VoucherWatch {
  idPembayaran: number
  phone: string
  createdAt: number
}

function readWatches(): VoucherWatch[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is VoucherWatch => {
      if (!item || typeof item !== "object") return false
      const watch = item as Partial<VoucherWatch>
      return (
        typeof watch.idPembayaran === "number" &&
        typeof watch.phone === "string" &&
        typeof watch.createdAt === "number" &&
        Date.now() - watch.createdAt < MAX_WATCH_AGE_MS
      )
    })
  } catch {
    return []
  }
}

function writeWatches(watches: VoucherWatch[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(watches))
  } catch {
    // Mode privat bisa menolak penyimpanan; popup tetap bekerja saat halaman aktif.
  }
}

export function removeVoucherWatch(idPembayaran: number) {
  writeWatches(readWatches().filter((item) => item.idPembayaran !== idPembayaran))
}

// Dipanggil halaman QRIS setelah appointment dibuat / pembayaran dilaporkan.
// Notifier di layout akan terus mengecek status sampai admin memverifikasi.
export function watchVoucherPayment(idPembayaran: number, phone: string) {
  if (!Number.isInteger(idPembayaran) || idPembayaran <= 0 || !phone.trim()) return

  const watches = readWatches().filter(
    (item) => item.idPembayaran !== idPembayaran,
  )
  watches.push({ idPembayaran, phone: phone.trim(), createdAt: Date.now() })
  writeWatches(watches)
}

function isVoucherNotice(value: unknown): value is LoyaltyVoucherNotice {
  if (!value || typeof value !== "object") return false
  const voucher = value as Partial<LoyaltyVoucherNotice>
  return (
    typeof voucher.kodeVoucher === "string" &&
    typeof voucher.catName === "string" &&
    typeof voucher.visitCount === "number"
  )
}

export default function VoucherNotifier() {
  const [vouchers, setVouchers] = useState<LoyaltyVoucherNotice[]>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    let active = true
    let checking = false

    async function checkStatus() {
      if (checking) return
      const watches = readWatches()
      if (watches.length === 0) return

      checking = true
      try {
        for (const watch of watches) {
          const params = new URLSearchParams({
            idPembayaran: String(watch.idPembayaran),
            phone: watch.phone,
          })

          let data: unknown
          try {
            const response = await fetch(
              `/api/appointment/payment/status?${params.toString()}`,
              { cache: "no-store" },
            )
            if (!response.ok) continue
            data = await response.json().catch(() => null)
          } catch {
            // Jaringan sedang bermasalah; coba lagi pada interval berikutnya.
            continue
          }

          if (!data || typeof data !== "object") continue
          const status = (data as { statusPembayaran?: unknown }).statusPembayaran
          const rawVouchers = (data as { loyaltyVouchers?: unknown }).loyaltyVouchers

          if (status === "Paid") {
            removeVoucherWatch(watch.idPembayaran)
            const notices = Array.isArray(rawVouchers)
              ? rawVouchers.filter(isVoucherNotice)
              : []
            if (active && notices.length > 0) {
              setVouchers(notices)
              setIsOpen(true)
            }
          } else if (status === "rejected") {
            removeVoucherWatch(watch.idPembayaran)
          }
        }
      } finally {
        checking = false
      }
    }

    void checkStatus()
    const timer = setInterval(() => {
      if (active) void checkStatus()
    }, POLL_INTERVAL_MS)

    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  if (!isOpen) return null

  return (
    <LoyaltyVoucherPopup
      vouchers={vouchers}
      onClose={() => {
        setIsOpen(false)
        setVouchers([])
      }}
    />
  )
}
