import type { Closure } from "./tokoTypes"

export function getClosureStatus(item: Closure, now: number) {
  const start = new Date(item.mulai).getTime()
  const end = new Date(item.selesai).getTime()

  if (!item.aktif) {
    return {
      label: "Dibatalkan",
      style: "bg-gray-100 text-gray-600 border-gray-200",
      type: "cancelled"
    }
  }

  if (start <= now && end > now) {
    return {
      label: "Sedang Tutup",
      style: "bg-red-50 text-red-600 border-red-100",
      type: "active"
    }
  }

  if (start > now) {
    return {
      label: "Terjadwal",
      style: "bg-blue-50 text-blue-700 border-blue-100",
      type: "upcoming"
    }
  }

  return {
    label: "Selesai",
    style: "bg-gray-100 text-gray-600 border-gray-200",
    type: "finished"
  }
}
