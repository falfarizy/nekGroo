import { CalendarClock, CalendarDays, PawPrint } from "lucide-react"
import { formatPeriod } from "./tokoTypes"
import StatusBadge from "./TokoStatusBadge"

export default function UpcomingClosures({ upcoming, now }: { upcoming: import("./tokoTypes").Closure[]; now: number }) {
  return (
        <section className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <CalendarClock size={22} />
            </div>

            <div>
              <h2 className="text-xl font-serif text-[#214B36]">
                Penutupan Mendatang
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                {upcoming.length} penutupan yang telah dijadwalkan.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {upcoming
              .sort(
                (a, b) =>
                  new Date(a.mulai).getTime() -
                  new Date(b.mulai).getTime()
              )
              .map(item => (
                <div
                  key={item.idPenutupan}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-[#E9E5D9] rounded-xl p-4 bg-[#FAFAF8]"
                >
                  <div>
                    <p className="font-medium text-[#214B36]">
                      {item.alasan}
                    </p>

                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        {formatPeriod(item.mulai, item.selesai)}
                      </span>

                      <span className="flex items-center gap-2">
                        <PawPrint size={14} />
                        {item.affectedBookings} booking terdampak
                      </span>
                    </div>
                  </div>

                  <StatusBadge item={item} now={now} />
                </div>
              ))}
          </div>
        </section>
  )
}
