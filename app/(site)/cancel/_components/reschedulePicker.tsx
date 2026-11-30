"use client"

import { useSyncExternalStore } from "react"

import type { BookedByDate } from "@/app/(site)/appointment/_components/jadwal/calendar/utils"
import Schedule from "@/app/(site)/appointment/_components/jadwal/schedule"
import {
    getServerSlotSnapshot,
    getSlotSnapshot,
    loadAppointmentSlots,
    subscribeSlotStore,
} from "@/app/lib/appointment/slotStore"

interface ReschedulePickerProps {
    value: string | null
    isSameDate: boolean
    onSelect: (date: string) => void
}

export default function ReschedulePicker({
    value,
    isSameDate,
    onSelect,
}: ReschedulePickerProps) {
    // Sumber data slot yang sama dengan halaman appointment.
    const slotState = useSyncExternalStore(
        subscribeSlotStore,
        getSlotSnapshot,
        getServerSlotSnapshot,
    )

    const bookedByDate: BookedByDate | null = slotState.data

    return (
        <>
            <div className="flex flex-col gap-2">
                <h2 className="font-fraunces text-[24px] text-[#233D31]">
                    Pilih tanggal baru
                </h2>
                <p className="font-dmsans text-[13px] leading-6 text-[#737A70]">
                    Tanggal yang sudah penuh tidak dapat dipilih.
                </p>
            </div>

            <Schedule
                value={value}
                bookedByDate={bookedByDate}
                closedDates={slotState.closedDates}
                error={slotState.error}
                onRetry={() => {
                    void loadAppointmentSlots(true)
                }}
                onChange={onSelect}
            />

            {isSameDate && (
                <p
                    role="alert"
                    className="font-dmsans text-[12px] text-red-600"
                >
                    Pilih tanggal yang berbeda dari jadwal saat ini.
                </p>
            )}
        </>
    )
}
