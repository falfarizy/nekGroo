import type { Pengajuan } from "./pengajuanTypes"

export default function PengajuanStatusBadge({ status }: { status: Pengajuan["status"] }) {
    const statusMap: Record<
        Pengajuan["status"],
        { label: string; style: string }
    > = {
        pending: {
            label: "Menunggu",
            style: "border-amber-100 bg-amber-50 text-amber-700"
        },
        disetujui: {
            label: "Disetujui",
            style: "border-green-100 bg-green-50 text-green-700"
        },
        ditolak: {
            label: "Ditolak",
            style: "border-red-100 bg-red-50 text-red-700"
        }
    }
    const current = statusMap[status]

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${current.style}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {current.label}
        </span>
    )
}
