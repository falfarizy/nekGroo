import {
    MAX_SLOT_PER_DAY,
    MIN_BOOKING_DAYS_AHEAD,
    MONTHS_TO_SHOW,
    type DayStatus,
} from "./constants"

// Jumlah booking scheduled per tanggal (YYYY-MM-DD) dari DB.
export type BookedByDate = Record<string, number>

// Tanggal yang ditutup admin, berisi alasan penutupan.
export type ClosedDates = Record<string, string>

export interface MonthRef {
    year: number
    month: number
}

export interface DayState {
    iso: string
    status: DayStatus
    isDisabled: boolean
    isFull: boolean
    isClosed: boolean
    reason: string | null
}

// Format tanggal lokal ke YYYY-MM-DD (bukan UTC, agar tidak geser hari).
export function toLocalISO(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
}

// Normalkan tanggal ke 00:00 waktu lokal supaya perbandingan hanya per hari.
export function startOfDay(date: Date): Date {
    const normalized = new Date(date)
    normalized.setHours(0, 0, 0, 0)
    return normalized
}

export function addDays(date: Date, days: number): Date {
    const result = startOfDay(date)
    result.setDate(result.getDate() + days)
    return result
}

// "Hari ini" mengikuti Asia/Jakarta supaya sinkron dengan validasi server.
export function getTodayInJakartaDate(): Date {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date())

    const part = (type: string) =>
        Number(parts.find((item) => item.type === type)?.value ?? 0)

    return startOfDay(new Date(part("year"), part("month") - 1, part("day")))
}

// Tanggal paling awal yang masih boleh dipesan (default: besok / H-1).
export function getEarliestBookableDate(today: Date): Date {
    return addDays(today, MIN_BOOKING_DAYS_AHEAD)
}

// True jika tanggal sudah melewati batas booking (hari ini dan sebelumnya).
export function isBeforeBookingWindow(date: Date, today: Date): boolean {
    return startOfDay(date).getTime() < getEarliestBookableDate(today).getTime()
}

// Ambil daftar bulan yang ditampilkan, dimulai dari bulan `startDate`.
export function getVisibleMonths(startDate: Date, count = MONTHS_TO_SHOW): MonthRef[] {
    const year = startDate.getFullYear()
    const month = startDate.getMonth()

    return Array.from({ length: count }, (_, index) => {
        const date = new Date(year, month + index, 1)
        return { year: date.getFullYear(), month: date.getMonth() }
    })
}

// Sel kalender: kosong di awal bulan + tanggal 1..akhir bulan.
export function buildMonthCells(year: number, month: number): (number | null)[] {
    const firstDayOffset = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells: (number | null)[] = [
        ...Array.from({ length: firstDayOffset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ]

    while (cells.length % 7 !== 0) cells.push(null)

    return cells
}

export function getMonthLabel({ year, month }: MonthRef): string {
    return new Date(year, month, 1).toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
    })
}

export function formatLongDate(iso: string): string {
    return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    })
}

// Tentukan status satu sel tanggal berdasarkan tanggal hari ini dan pilihan user.
export function getDayState(params: {
    year: number
    month: number
    day: number
    today: Date
    value: string | null
    bookedByDate: BookedByDate
    closedDates?: ClosedDates
}): DayState {
    const { year, month, day, today, value, bookedByDate, closedDates = {} } = params

    const date = startOfDay(new Date(year, month, day))
    const iso = toLocalISO(date)
    const isPast = isBeforeBookingWindow(date, today)
    const isClosed = Boolean(closedDates[iso])
    const isFull = getAvailableSlots(iso, bookedByDate, closedDates) <= 0
    const isSelected = value === iso

    const status: DayStatus = isClosed
        ? "closed"
        : isSelected
          ? "selected"
          : isFull
            ? "full"
            : isPast
              ? "past"
              : "available"

    return {
        iso,
        status,
        isDisabled: isPast || isFull || isClosed,
        isFull,
        isClosed,
        reason: closedDates[iso] ?? null,
    }
}

// Sisa slot berdasarkan jumlah booking scheduled yang dikirim API dari DB.
// Tanggal yang tidak ada di map berarti belum ada booking (0).
export function getAvailableSlots(
    iso: string,
    bookedByDate: BookedByDate,
    closedDates: ClosedDates = {},
): number {
    if (closedDates[iso]) return 0

    const date = new Date(`${iso}T00:00:00`)
    if (Number.isNaN(date.getTime())) return 0

    const booked = Math.max(0, bookedByDate[iso] ?? 0)
    return Math.max(0, MAX_SLOT_PER_DAY - booked)
}
