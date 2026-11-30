export const JAKARTA_TIME_ZONE = "Asia/Jakarta"

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// Seluruh penjadwalan memakai WIB. Helper ini sengaja bebas dari db/client-only
// API supaya bisa dipakai baik di Route Handler maupun Client Component.
export function getJakartaDay(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)

  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? ""

  return `${part("year")}-${part("month")}-${part("day")}`
}

export function getJakartaToday(now: Date = new Date()): string {
  return getJakartaDay(now)
}

// Menerima hanya YYYY-MM-DD dan menolak tanggal kalender yang tidak valid,
// misalnya 2026-02-30.
export function parseJakartaDay(value: unknown): string | null {
  if (typeof value !== "string" || !DAY_PATTERN.test(value)) return null

  const parsed = new Date(`${value}T00:00:00.000+07:00`)

  if (!Number.isFinite(parsed.getTime())) return null

  return getJakartaDay(parsed) === value ? value : null
}

// Tutup selama tepat satu hari. `selesai` adalah batas eksklusif pukul 00:00
// WIB hari berikutnya, sehingga getClosureDates() tetap menghitung satu hari.
export function oneDayClosure(tanggal: string): { mulai: Date; selesai: Date } {
  const mulai = new Date(`${tanggal}T00:00:00.000+07:00`)
  const selesai = new Date(mulai.getTime() + 24 * 60 * 60 * 1000)

  return { mulai, selesai }
}

function toDate(value: string | Date): Date {
  if (typeof value === "string") {
    if (DAY_PATTERN.test(value)) {
      return new Date(`${value}T00:00:00.000+07:00`)
    }

    return new Date(value)
  }

  return value
}

export function formatClosureDate(value: string | Date): string {
  const parsed = toDate(value)

  if (!Number.isFinite(parsed.getTime())) return "-"

  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed)
}

// Data lama masih bisa berupa rentang beberapa hari. Tampilkan satu tanggal
// untuk penutupan 1 hari, dan rentang tanpa jam untuk data lama.
export function formatClosurePeriod(
  mulai: string | Date,
  selesai: string | Date,
): string {
  const start = toDate(mulai)
  const end = toDate(selesai)

  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime())
  ) {
    return "-"
  }

  const lastDay = new Date(end.getTime() - 1)

  if (getJakartaDay(start) === getJakartaDay(lastDay)) {
    return formatClosureDate(start)
  }

  return `${formatClosureDate(start)} — ${formatClosureDate(lastDay)}`
}
