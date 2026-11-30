"use client"

import { useSyncExternalStore } from "react"
import MonthCarousel from "./calendar/monthCarousel"
import MonthGrid from "./calendar/monthGrid"
import ScheduleLegend from "./calendar/scheduleLegend"
import {
    formatLongDate,
    getTodayInJakartaDate,
    getVisibleMonths,
    type BookedByDate,
    type ClosedDates,
} from "./calendar/utils"

export { MAX_SLOT_PER_DAY } from "./calendar/constants"

export interface ScheduleProps {
    value: string | null
    bookedByDate: BookedByDate | null
    closedDates: ClosedDates
    error?: string | null
    onRetry?: () => void
    onChange: (date: string) => void
}

// Kalender hanya dirender di client agar tidak terjadi hydration mismatch
// akibat perbedaan tanggal/timezone server dan browser.
const subscribe = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

interface SchedulePlaceholderProps {
    error?: string | null
    onRetry?: () => void
}

function SchedulePlaceholder({ error, onRetry }: SchedulePlaceholderProps) {
    return (
        <div className="bg-white rounded-[15px] border-2 border-gray-200 p-[20] flex flex-col gap-3 text-center font-dmsans text-[13px] text-gray-400">
            <span>{error ? error : "Memuat jadwal..."}</span>
            {error && onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="self-center rounded-[10px] border border-gray-300 px-4 py-2 text-[#233D31] hover:border-green-800 hover:text-green-800"
                >
                    Coba lagi
                </button>
            )}
        </div>
    )
}

function SelectedDateInfo({
    value,
    closedDates,
}: {
    value: string | null
    closedDates: ClosedDates
}) {
    const reason = value ? closedDates[value] : null

    return (
        <div className="min-h-[20] font-dmsans text-[12px] text-[#233D31]">
            {value ? (
                <div className="flex flex-col gap-1">
                    <span>
                        Jadwal dipilih:{" "}
                        <span className="font-bold text-green-800">{formatLongDate(value)}</span>
                    </span>
                    {reason && (
                        <span className="text-amber-700">Toko tutup: {reason}</span>
                    )}
                </div>
            ) : (
                <span className="text-gray-400">Belum ada tanggal yang dipilih.</span>
            )}
        </div>
    )
}

export default function Schedule({
    value,
    bookedByDate,
    closedDates,
    error = null,
    onRetry,
    onChange,
}: ScheduleProps) {
    const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot)

    if (!mounted || !bookedByDate) {
        return <SchedulePlaceholder error={error} onRetry={onRetry} />
    }

    const today = getTodayInJakartaDate()
    const months = getVisibleMonths(today)

    return (
        <div className="bg-white rounded-[15px] border-2 border-gray-200 p-[20] flex flex-col gap-4 overflow-hidden max-w-[550]">
            <p className="font-dmsans text-[11px] text-gray-500">
                Booking paling lambat H-1 — tanggal hari ini tidak dapat dipilih.
            </p>

            <MonthCarousel
                pages={months.map((monthRef) => ({
                    key: `${monthRef.year}-${monthRef.month}`,
                    content: (
                        <MonthGrid
                            monthRef={monthRef}
                            today={today}
                            value={value}
                            bookedByDate={bookedByDate}
                            closedDates={closedDates}
                            onChange={onChange}
                        />
                    ),
                }))}
            />

            <ScheduleLegend />

            <SelectedDateInfo value={value} closedDates={closedDates} />
        </div>
    )
}
