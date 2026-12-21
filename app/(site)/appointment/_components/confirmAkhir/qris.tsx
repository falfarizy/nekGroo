"use client"

import { useEffect, useMemo, useState } from "react"
import QRCode from "qrcode"
import type { AppointmentResult } from "@/app/lib/appointment/types"
import { buatQrisDinamis } from "@/app/lib/qris/qris"
import { watchVoucherPayment } from "@/app/(site)/_components/voucherNotifier"
import { formatRupiah } from "../jastip/_components/listBarang"

interface QrisProps {
    result: AppointmentResult
    phone: string
    onBack?: () => void
}

export default function Qris({ result, phone }: QrisProps) {
    // Nominal QRIS selalu mengikuti total akhir dari server.
    const qrisPayload = useMemo(
        () => buatQrisDinamis(result.totalPembayaran),
        [result.totalPembayaran],
    )
    const [qrDataUrl, setQrDataUrl] = useState("")
    const [qrError, setQrError] = useState<string | null>(null)
    const [sudahLapor, setSudahLapor] = useState(false)
    const [sedangMelapor, setSedangMelapor] = useState(false)
    const [laporError, setLaporError] = useState<string | null>(null)

    console.log("Total pembayaran:", result.totalPembayaran)
    console.log("Payload QRIS:", qrisPayload)

    // Daftarkan pembayaran ke notifier global. Saat admin menyetujui pembayaran,
    // popup voucher langsung muncul di halaman user tanpa refresh.
    useEffect(() => {
        watchVoucherPayment(result.idPembayaran, phone)
    }, [result.idPembayaran, phone])

    useEffect(() => {
        let aktif = true

        QRCode.toDataURL(qrisPayload, {
            width: 240,
            margin: 2,
            errorCorrectionLevel: "M",
            color: { dark: "#233D31", light: "#FFFFFF" },
        })
            .then((url) => {
                if (aktif) setQrDataUrl(url)
            })
            .catch(() => {
                if (aktif) setQrError("Gagal membuat QRIS. Silakan coba lagi.")
            })

        return () => {
            aktif = false
        }
    }, [qrisPayload])

    async function handleLaporPembayaran() {
        if (sedangMelapor || sudahLapor) return

        setSedangMelapor(true)
        setLaporError(null)

        try {   
            const response = await fetch("/api/appointment/payment", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    idPembayaran: result.idPembayaran,
                    phone,
                }),
            })
            const data: unknown = await response.json().catch(() => null)

            if (!response.ok) {
                const message =
                    data && typeof data === "object" && "error" in data &&
                    typeof (data as { error?: unknown }).error === "string"
                        ? (data as { error: string }).error
                        : "Gagal melaporkan pembayaran"
                throw new Error(message)
            }

            watchVoucherPayment(result.idPembayaran, phone)
            setSudahLapor(true)
        } catch (error) {
            setLaporError(
                error instanceof Error ? error.message : "Gagal melaporkan pembayaran",
            )
        } finally {
            setSedangMelapor(false)
        }
    }

    return (
        <div className="flex flex-col px-6 py-8">
            <div className="flex flex-col gap-6 rounded-[18px] bg-white px-6 py-8 max-w-[550] mx-auto">
                <div className="flex flex-col gap-2">
                    <h1 className="font-fraunces text-[30px] text-[#233D31]">Pembayaran QRIS</h1>
                    <p className="font-dmsans text-[14px] leading-6 text-[#737A70]">
                        Data appointment tersimpan. Pindai QRIS di bawah ini untuk membayar sesuai total akhir.
                    </p>
                </div>

                <div className="flex flex-col items-center gap-3 rounded-[15px] border border-[#E4E5DA] bg-[#F5F5F0] px-6 py-8">
                    <div className="flex h-[240] w-[240] items-center justify-center rounded-[12px] bg-white">
                        {qrDataUrl ? (
                            <img
                                src={qrDataUrl}
                                alt={`QRIS pembayaran ${formatRupiah(result.totalPembayaran)}`}
                                className="h-[240] w-[240] object-contain"
                            />
                        ) : (
                            <span className="font-dmsans text-[12px] text-[#737A70]">
                                {qrError ?? "Membuat QRIS..."}
                            </span>
                        )}
                    </div>
                    <p className="font-dmsans text-[22px] font-bold text-[#233D31]">
                        {formatRupiah(result.totalPembayaran)}
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    {result.idBooking != null && (
                        <div className="flex justify-between gap-4">
                            <span className="font-dmsans text-[12px] text-[#737A70]">ID Booking</span>
                            <span className="font-dmsans text-[13px] text-[#233D31]">{result.idBooking}</span>
                        </div>
                    )}
                    <div className="flex justify-between gap-4">
                        <span className="font-dmsans text-[12px] text-[#737A70]">ID Pembayaran</span>
                        <span className="font-dmsans text-[13px] text-[#233D31]">{result.idPembayaran}</span>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <p className="font-dmsans text-[12px] leading-5 text-[#737A70]">
                        Setelah pembayaran berhasil, laporkan statusnya agar admin dapat memverifikasi.
                        Jadwal Anda akan aktif setelah verifikasi selesai.
                    </p>

                    {sudahLapor ? (
                        <div className="rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3 font-dmsans text-[12px] text-amber-800">
                            Pembayaran dilaporkan. Status booking Anda sekarang menunggu verifikasi admin.
                        </div>
                    ) : (
                        <>
                            {laporError && (
                                <p className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 font-dmsans text-[12px] text-red-700">
                                    {laporError}
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={() => { void handleLaporPembayaran() }}
                                disabled={sedangMelapor}
                                className="h-[50] rounded-full bg-green-800 font-dmsans text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-gray-400 disabled:hover:bg-gray-400"
                            >
                                {sedangMelapor ? "Mengirim laporan..." : "Saya Sudah Bayar"}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
