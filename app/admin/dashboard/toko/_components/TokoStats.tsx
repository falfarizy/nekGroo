import { CalendarClock, CheckCircle2, Power, Store } from "lucide-react"
import StatCard from "./TokoStatCard"

export default function TokoStats({ activeClosure, upcoming, finished }: { activeClosure: import("./tokoTypes").Closure | null | undefined; upcoming: import("./tokoTypes").Closure[]; finished: import("./tokoTypes").Closure[] }) {
  return (
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Status Toko"
          value={activeClosure ? 0 : 1}
          description={activeClosure ? "Sedang tidak beroperasi" : "Sedang beroperasi"}
          icon={Store}
          variant={activeClosure ? "danger" : "normal"}
        />

        <StatCard
          title="Penutupan Aktif"
          value={activeClosure ? 1 : 0}
          description="Penutupan berlangsung sekarang"
          icon={Power}
          variant={activeClosure ? "danger" : "normal"}
        />

        <StatCard
          title="Penutupan Terjadwal"
          value={upcoming.length}
          description="Periode penutupan mendatang"
          icon={CalendarClock}
          variant={upcoming.length > 0 ? "warning" : "normal"}
        />

        <StatCard
          title="Riwayat Selesai"
          value={finished.length}
          description="Periode penutupan berakhir"
          icon={CheckCircle2}
        />
      </section>
  )
}
