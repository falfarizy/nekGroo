"use client"

import { useEffect, useMemo, useState } from "react"
import QRCode from "qrcode"
import type { AppointmentResult } from "@/app/lib/appointment/types"
import { buatQrisDinamis } from "@/app/lib/qris/qris"
import { formatRupiah } from "../jastip/_components/listBarang"

interface QrisProps {
    result: AppointmentResult
    onBack?: () => void
}

export default function Qris({ result, onBack }: QrisProps) {
    // Nominal QRIS selalu mengikuti total akhir dari server.
    const qrisPayload = useMemo(
        () => buatQrisDinamis(result.totalPembayaran),
        [result.totalPembayaran],
    )
    const [qrDataUrl, setQrDataUrl] = useState("")
    const [qrError, setQrError] = useState<string | null>(null)
    const [sudahDisalin, setSudahDisalin] = useState(false)

    useEffect(() => {
        let aktif = true
        setQrDataUrl("")
        setQrError(null)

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

    const handleSalin = async () => {
        try {
            await navigator.clipboard.writeText(qrisPayload)
            setSudahDisalin(true)
            window.setTimeout(() => setSudahDisalin(false), 2000)
        } catch {
            setSudahDisalin(false)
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
                    <button
                        type="button"
                        onClick={() => { void handleSalin() }}
                        disabled={!qrisPayload}
                        className="h-[38] rounded-full border border-green-800 px-5 font-dmsans text-[12px] text-green-800 transition hover:bg-green-800 hover:text-white disabled:cursor-not-allowed disabled:border-gray-400 disabled:text-gray-500 disabled:hover:bg-transparent"
                    >
                        {sudahDisalin ? "QRIS tersalin" : "Salin kode QRIS"}
                    </button>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex justify-between gap-4">
                        <span className="font-dmsans text-[12px] text-[#737A70]">ID Booking</span>
                        <span className="font-dmsans text-[13px] text-[#233D31]">{result.idBooking}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                        <span className="font-dmsans text-[12px] text-[#737A70]">ID Pembayaran</span>
                        <span className="font-dmsans text-[13px] text-[#233D31]">{result.idPembayaran}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
