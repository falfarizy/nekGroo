"use client"

import type { AppointmentResult } from "@/app/lib/appointment/types"
import { formatRupiah } from "../jastip/_components/listBarang"

interface QrisProps {
    result: AppointmentResult
    onBack?: () => void
}

export default function Qris({ result, onBack }: QrisProps) {
    return (
        <div className="flex flex-col px-6 py-8">
            <div className="flex flex-col gap-6 rounded-[18px] bg-white px-6 py-8 max-w-[550] mx-auto">
                <div className="flex flex-col gap-2">
                    <h1 className="font-fraunces text-[30px] text-[#233D31]">Pembayaran QRIS</h1>
                    <p className="font-dmsans text-[14px] leading-6 text-[#737A70]">
                        Data appointment tersimpan. Lanjutkan pembayaran dengan QRIS di bawah ini.
                    </p>
                </div>

                <div className="flex flex-col items-center gap-3 rounded-[15px] border border-[#E4E5DA] bg-[#F5F5F0] px-6 py-8">
                    <div className="flex h-[140] w-[140] items-center justify-center rounded-[12px] bg-white text-center font-dmsans text-[12px] text-[#737A70]">
                        QRIS
                    </div>
                    <p className="font-dmsans text-[22px] font-bold text-[#233D31]">
                        {formatRupiah(result.totalPembayaran)}
                    </p>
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

                {onBack && (
                    <button
                        type="button"
                        onClick={onBack}
                        className="border-2 border-green-800 rounded-[20px] h-[50px] text-green-800 hover:bg-green-800 hover:text-white transition"
                    >
                        Kembali
                    </button>
                )}
            </div>
        </div>
    )
}
