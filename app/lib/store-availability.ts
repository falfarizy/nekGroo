import { and, asc, eq, gt, lt } from "drizzle-orm"

import { db } from "@/app/db"
import { penutupanToko } from "@/app/db/schema"
import { getJakartaDay } from "@/app/lib/jakarta-date"

export { getJakartaDay }

export interface StoreClosure {
  mulai: Date
  selesai: Date
  alasan: string
}

export interface StoreAvailability {
  available: boolean
  reason: string | null
  closures: StoreClosure[]
}

// Tanggal (Asia/Jakarta) -> alasan penutupan. Dipakai kalender dan validasi booking.
export type ClosedDates = Record<string, string>

// Semua hari yang tersentuh periode tutup. Hari yang berakhir tepat di
// tengah malam tidak ikut terhitung.
export function getClosureDates(
  mulai: Date,
  selesai: Date,
  limit = 370,
): string[] {
  const from = getJakartaDay(mulai)
  const to = getJakartaDay(new Date(selesai.getTime() - 1))

  if (from > to) return []

  const dates: string[] = []
  const cursor = new Date(`${from}T00:00:00.000Z`)
  const last = new Date(`${to}T00:00:00.000Z`)

  while (cursor <= last && dates.length < limit) {
    dates.push(cursor.toISOString().slice(0, 10))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }

  return dates
}

async function getActiveClosures(start: Date, end: Date) {
  return db
    .select({
      mulai: penutupanToko.mulai,
      selesai: penutupanToko.selesai,
      alasan: penutupanToko.alasan,
    })
    .from(penutupanToko)
    .where(
      and(
        eq(penutupanToko.aktif, true),
        lt(penutupanToko.mulai, end),
        gt(penutupanToko.selesai, start),
      ),
    )
    .orderBy(asc(penutupanToko.mulai))
}

export async function getClosedDates(
  from: string,
  to: string,
): Promise<ClosedDates> {
  const start = new Date(`${from}T00:00:00.000+07:00`)
  const end = new Date(`${to}T23:59:59.999+07:00`)
  const closures = await getActiveClosures(start, end)

  const result: ClosedDates = {}
  for (const closure of closures) {
    for (const date of getClosureDates(closure.mulai, closure.selesai)) {
      if (date >= from && date <= to && !result[date]) {
        result[date] = closure.alasan
      }
    }
  }

  return result
}

export async function checkStoreAvailability(
  date: Date,
): Promise<StoreAvailability> {
  if (!Number.isFinite(date.getTime())) {
    throw new Error("Tanggal tidak valid")
  }

  const day = getJakartaDay(date)
  const start = new Date(`${day}T00:00:00.000+07:00`)
  const end = new Date(`${day}T23:59:59.999+07:00`)
  const closures = await getActiveClosures(start, end)

  return {
    available: closures.length === 0,
    reason: closures[0]?.alasan ?? null,
    closures,
  }
}
