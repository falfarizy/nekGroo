import { CalendarDays } from "lucide-react"
import { formatDate } from "./jadwalUtils"

export default function JadwalHeader({ today }: { today: string }) {
  return (
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-wide text-[#78917C]">
            NEKGROO / JADWAL
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Jadwal Grooming
          </h1>

          <p className="text-sm text-[#7A857B] mt-3">
            Pantau dan kelola seluruh jadwal grooming pelanggan.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-3 bg-white border border-[#E9E5D9] rounded-xl text-sm text-[#526D59]">
          <CalendarDays size={18} />
          <span>{formatDate(today)}</span>
        </div>
      </section>
  )
}
