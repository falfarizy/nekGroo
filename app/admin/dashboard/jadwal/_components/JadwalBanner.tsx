import { CalendarDays, Scissors } from "lucide-react"

export default function JadwalBanner({ todayBookings }: { todayBookings: unknown[] }) {
  return (
      <section className="relative overflow-hidden bg-[#214B36] rounded-3xl p-6 sm:p-8 text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-[#D5E5D2] text-sm">
              <Scissors size={18} />
              <span>Grooming Schedule</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif mt-3">
              Jadwal teratur, pelayanan lebih baik.
            </h2>

            <p className="text-sm text-[#D5E5D2] mt-3 leading-relaxed">
              Pastikan setiap booking tercatat dengan baik agar
              pelayanan grooming berjalan lancar dan terorganisir.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white/10 border border-white/10 rounded-2xl p-5 min-w-[220px]">
            <div className="bg-[#DCE9D5] text-[#214B36] rounded-xl p-3">
              <CalendarDays size={24} />
            </div>

            <div>
              <p className="text-sm text-[#D5E5D2]">
                Jadwal hari ini
              </p>

              <p className="text-3xl font-semibold mt-1">
                {todayBookings.length}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute -right-16 -bottom-24 w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute -right-8 -top-20 w-48 h-48 rounded-full bg-white/5" />
      </section>
  )
}
