import Link from "next/link"

import { formatLongDate } from "@/app/(site)/appointment/_components/jadwal/calendar/utils"
import type { PengajuanResult } from "@/app/lib/pengajuan/types"

import { primaryButtonClass, secondaryButtonClass } from "./utils"

export default function PengajuanResultCard({
    result,
    onReset,
}: {
    result: PengajuanResult
    onReset: () => void
}) {
    const isCancel = result.jenisPengajuan === "pembatalan"

    return (
        <section className="flex flex-col gap-4 rounded-[18px] bg-white px-6 py-8">
            <h2 className="font-fraunces text-[24px] text-[#233D31]">
                Pengajuan terkirim
            </h2>
            <p className="font-dmsans text-[14px] leading-6 text-[#737A70]">
                {isCancel
                    ? "Pengajuan pembatalan menunggu persetujuan admin. Booking tetap berlaku sampai pengajuan disetujui."
                    : "Jadwal baru masih menunggu persetujuan admin. Jadwal lama tetap berlaku sampai pengajuan disetujui."}
            </p>
            <div className="flex flex-col gap-2 rounded-[15px] bg-[#F5F5F0] px-5 py-4">
                <div className="flex justify-between gap-4">
                    <span className="font-dmsans text-[12px] text-[#737A70]">
                        ID Pengajuan
                    </span>
                    <span className="font-dmsans text-[13px] text-[#233D31]">
                        {result.idPengajuan}
                    </span>
                </div>
                <div className="flex justify-between gap-4">
                    <span className="font-dmsans text-[12px] text-[#737A70]">
                        Jenis pengajuan
                    </span>
                    <span className="font-dmsans text-[13px] text-[#233D31]">
                        {isCancel ? "Pembatalan booking" : "Ubah jadwal"}
                    </span>
                </div>
                {result.jenisPengajuan === "reschedule" && (
                    <div className="flex justify-between gap-4">
                        <span className="font-dmsans text-[12px] text-[#737A70]">
                            Tanggal baru
                        </span>
                        <span className="font-dmsans text-[13px] font-bold text-green-800">
                            {formatLongDate(result.tanggalReschedule)}
                        </span>
                    </div>
                )}
                <div className="flex justify-between gap-4">
                    <span className="font-dmsans text-[12px] text-[#737A70]">
                        Status
                    </span>
                    <span className="font-dmsans text-[13px] text-[#233D31]">
                        Menunggu persetujuan
                    </span>
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <button
                    type="button"
                    onClick={onReset}
                    className={primaryButtonClass}
                >
                    Cari booking lain
                </button>
                <Link
                    href="/"
                    className={`${secondaryButtonClass} flex items-center justify-center`}
                >
                    Kembali ke beranda
                </Link>
            </div>
        </section>
    )
}
