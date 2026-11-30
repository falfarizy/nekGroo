import { CheckCircle2, ClipboardList, Clock3, XCircle } from "lucide-react"
import StatCard from "./PengajuanStatCard"

export default function PengajuanStats({ counts, items }: { counts: { pending: number; disetujui: number; ditolak: number }; items: import("./pengajuanTypes").Pengajuan[] }) {
  return (
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Menunggu"
                    value={counts.pending}
                    icon={Clock3}
                    description="Perlu diproses"
                />
                <StatCard
                    title="Disetujui"
                    value={counts.disetujui}
                    icon={CheckCircle2}
                    description="Pengajuan diterima"
                />
                <StatCard
                    title="Ditolak"
                    value={counts.ditolak}
                    icon={XCircle}
                    description="Pengajuan ditolak"
                />
                <StatCard
                    title="Total Pengajuan"
                    value={items.length}
                    icon={ClipboardList}
                    description="Semua pengajuan"
                />
            </section>
  )
}
