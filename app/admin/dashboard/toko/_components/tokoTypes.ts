import {
  formatClosureDate,
  formatClosurePeriod,
} from "@/app/lib/jakarta-date"

export type Closure = {
  idPenutupan: number
  mulai: string
  selesai: string
  alasan: string
  aktif: boolean
  affectedBookings: number
}

export type TokoForm = {
  tanggal: string
  alasan: string
}

export const initialForm: TokoForm = {
  tanggal: "",
  alasan: ""
}

export function formatDate(date: string) {
  return formatClosureDate(date)
}

export function formatPeriod(mulai: string, selesai: string) {
  return formatClosurePeriod(mulai, selesai)
}
