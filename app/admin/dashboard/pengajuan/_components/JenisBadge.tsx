import { CalendarDays, XCircle } from "lucide-react"
import type { Pengajuan } from "./pengajuanTypes"

export default function PengajuanJenisBadge({ jenis }: { jenis: Pengajuan["jenis"] }) {
    const isReschedule = jenis === "reschedule"

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                isReschedule
                    ? "border-blue-100 bg-blue-50 text-blue-700"
                    : "border-amber-100 bg-amber-50 text-amber-700"
            }`}
        >
            {isReschedule ? <CalendarDays size={14} /> : <XCircle size={14} />}
            {isReschedule ? "Ubah jadwal" : "Pembatalan"}
        </span>
    )
}
