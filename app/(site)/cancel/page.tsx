"use client"

import { useState } from "react"

import type {
    BookingLookupResult,
    PengajuanResult,
} from "@/app/lib/pengajuan/types"

import BookingLookupForm from "./_components/bookingLookupForm"
import BookingSummary from "./_components/bookingSummary"
import CancelNotice from "./_components/cancelNotice"
import PengajuanForm from "./_components/pengajuanForm"
import PengajuanModeTabs from "./_components/pengajuanModeTabs"
import PengajuanResultCard from "./_components/pengajuanResult"
import PendingRequestNotice from "./_components/pendingRequestNotice"
import ReschedulePicker from "./_components/reschedulePicker"
import {
    getErrorMessage,
    isBooking,
    isPengajuanResult,
    primaryButtonClass,
    type PengajuanMode,
} from "./_components/utils"

export default function Canceled() {
    const [idBooking, setIdBooking] = useState("")
    const [phone, setPhone] = useState("")
    const [booking, setBooking] = useState<BookingLookupResult | null>(null)
    const [lookupError, setLookupError] = useState<string | null>(null)
    const [isLookingUp, setIsLookingUp] = useState(false)

    const [mode, setMode] = useState<PengajuanMode>("reschedule")
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    const [alasan, setAlasan] = useState("")
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [result, setResult] = useState<PengajuanResult | null>(null)

    const hasPendingRequest = Boolean(booking?.pendingRequest)
    const isSameDate = Boolean(booking && selectedDate === booking.currentDate)
    const canSubmit = Boolean(
        booking &&
        booking.bookingStatus === "scheduled" &&
        alasan.trim() &&
        !hasPendingRequest &&
        !isSubmitting &&
        (mode === "cancel" || (selectedDate && !isSameDate)),
    )

    const handleLookup = async (event: React.FormEvent) => {
        event.preventDefault()
        setLookupError(null)
        setBooking(null)
        setSelectedDate(null)
        setAlasan("")
        setMode("reschedule")
        setSubmitError(null)
        setIsLookingUp(true)

        try {
            const params = new URLSearchParams({
                idBooking: idBooking.trim(),
                phone: phone.trim(),
            })
            const response = await fetch(`/api/booking/lookup?${params.toString()}`, {
                cache: "no-store",
            })
            const data: unknown = await response.json().catch(() => null)

            if (!response.ok) {
                throw new Error(getErrorMessage(data, "Gagal mencari booking"))
            }
            if (!isBooking(data)) {
                throw new Error("Respons booking tidak valid")
            }

            setBooking(data)
        } catch (error) {
            setLookupError(
                error instanceof Error ? error.message : "Gagal mencari booking",
            )
        } finally {
            setIsLookingUp(false)
        }
    }

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault()
        if (!booking || !canSubmit) return
        if (mode === "reschedule" && !selectedDate) return

        const isCancel = mode === "cancel"
        const fallbackError = isCancel
            ? "Gagal mengajukan pembatalan"
            : "Gagal mengajukan ubah jadwal"

        setIsSubmitting(true)
        setSubmitError(null)

        try {
            const response = await fetch(
                isCancel
                    ? "/api/pengajuan/cancel"
                    : "/api/pengajuan/reschedule",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        idBooking: booking.idBooking,
                        phone: booking.phone,
                        alasan: alasan.trim(),
                        ...(isCancel
                            ? {}
                            : { tanggalReschedule: selectedDate }),
                    }),
                },
            )
            const data: unknown = await response.json().catch(() => null)

            if (!response.ok) {
                throw new Error(getErrorMessage(data, fallbackError))
            }
            if (!isPengajuanResult(data)) {
                throw new Error("Respons pengajuan tidak valid")
            }

            setResult(data)
            setBooking((prev) =>
                prev
                    ? {
                          ...prev,
                          pendingRequest: {
                              jenis: data.jenisPengajuan,
                              tanggalReschedule:
                                  data.jenisPengajuan === "reschedule"
                                      ? data.tanggalReschedule
                                      : null,
                          },
                      }
                    : prev,
            )
        } catch (error) {
            setSubmitError(
                error instanceof Error ? error.message : fallbackError,
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const changeMode = (nextMode: PengajuanMode) => {
        setMode(nextMode)
        setSubmitError(null)
    }

    const resetLookup = () => {
        setResult(null)
        setBooking(null)
        setSelectedDate(null)
        setAlasan("")
        setMode("reschedule")
        setLookupError(null)
        setSubmitError(null)
    }

    const handleDateSelect = (date: string) => {
        setSelectedDate(date)
        setSubmitError(null)
    }

    return (
        <div className="min-h-screen bg-[#E4E5DA] px-6 py-8">
            <div className="mx-auto flex max-w-[620px] flex-col gap-6 pb-24">
                <div className="flex flex-col gap-2 text-center">
                    <h1 className="font-fraunces text-[30px] text-[#233D31]">
                        Kelola Booking
                    </h1>
                    <p className="font-dmsans text-[14px] leading-6 text-[#737A70]">
                        Cari booking Anda untuk mengubah jadwal atau membatalkan
                        booking. Pengajuan akan diproses oleh admin.
                    </p>
                </div>

                {result ? (
                    <PengajuanResultCard result={result} onReset={resetLookup} />
                ) : !booking ? (
                    <BookingLookupForm
                        idBooking={idBooking}
                        phone={phone}
                        error={lookupError}
                        isLookingUp={isLookingUp}
                        onIdBookingChange={setIdBooking}
                        onPhoneChange={setPhone}
                        onSubmit={handleLookup}
                    />
                ) : (
                    <>
                        <BookingSummary booking={booking} onChange={resetLookup} />

                        {booking.bookingStatus === "expired" ? (
                            <section className="flex flex-col gap-4 rounded-[18px] bg-white px-6 py-8">
                                <h2 className="font-fraunces text-[24px] text-[#233D31]">
                                    Booking kedaluwarsa
                                </h2>
                                <p className="font-dmsans text-[14px] leading-6 text-[#737A70]">
                                    Batas pembayaran 30 menit sudah terlewat. Slot telah dilepas
                                    dan booking tidak dapat diubah atau diajukan kembali.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetLookup}
                                    className={primaryButtonClass}
                                >
                                    Cari booking lain
                                </button>
                            </section>
                        ) : booking.bookingStatus === "canceled" ? (
                            <section className="flex flex-col gap-4 rounded-[18px] bg-white px-6 py-8">
                                <h2 className="font-fraunces text-[24px] text-[#233D31]">
                                    Booking sudah dibatalkan
                                </h2>
                                <p className="font-dmsans text-[14px] leading-6 text-[#737A70]">
                                    Pengajuan pembatalan sudah disetujui admin. Booking ini tidak
                                    dapat diubah atau diajukan kembali.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetLookup}
                                    className={primaryButtonClass}
                                >
                                    Cari booking lain
                                </button>
                            </section>
                        ) : booking.pendingRequest ? (
                            <PendingRequestNotice
                                pending={booking.pendingRequest}
                            />
                        ) : (
                            <>
                                <PengajuanModeTabs
                                    mode={mode}
                                    onChange={changeMode}
                                />

                                {mode === "reschedule" ? (
                                    <ReschedulePicker
                                        value={selectedDate}
                                        isSameDate={isSameDate}
                                        onSelect={handleDateSelect}
                                    />
                                ) : (
                                    <CancelNotice />
                                )}

                                <PengajuanForm
                                    mode={mode}
                                    alasan={alasan}
                                    error={submitError}
                                    canSubmit={canSubmit}
                                    isSubmitting={isSubmitting}
                                    onAlasanChange={setAlasan}
                                    onSubmit={handleSubmit}
                                />
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
