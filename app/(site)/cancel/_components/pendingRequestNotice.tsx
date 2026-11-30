import { formatLongDate } from "@/app/(site)/appointment/_components/jadwal/calendar/utils"
import type { PendingPengajuan } from "@/app/lib/pengajuan/types"

export default function PendingRequestNotice({
    pending,
}: {
    pending: PendingPengajuan
}) {
    return (
        <p
            role="alert"
            className="rounded-[12px] border border-amber-200 bg-amber-50 px-4 py-3 font-dmsans text-[12px] leading-5 text-amber-800"
        >
            {pending.jenis === "reschedule" && pending.tanggalReschedule ? (
                <>
                    Pengajuan ubah jadwal ke{" "}
                    <strong>{formatLongDate(pending.tanggalReschedule)}</strong>{" "}
                    masih menunggu persetujuan.
                </>
            ) : (
                <>Pengajuan pembatalan booking ini masih menunggu persetujuan.</>
            )}
        </p>
    )
}
