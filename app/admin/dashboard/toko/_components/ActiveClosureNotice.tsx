import { AlertTriangle } from "lucide-react"
import { formatPeriod } from "./tokoTypes"

export default function ActiveClosureNotice({ activeClosure }: { activeClosure: import("./tokoTypes").Closure }) {
  return (
        <section className="bg-red-50 border border-red-100 rounded-2xl p-5 sm:p-6">
          <div className="flex gap-4">
            <div className="p-3 bg-white rounded-xl text-red-600 h-fit">
              <AlertTriangle size={22} />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-red-700">
                Penutupan sedang berlangsung
              </h3>

              <p className="text-sm text-red-600/80 mt-2">
                {activeClosure.alasan}
              </p>

              <div className="grid sm:grid-cols-2 gap-4 mt-4 text-sm">
                <div>
                  <p className="text-red-500/70">Tanggal</p>
                  <p className="font-medium text-red-700 mt-1">
                    {formatPeriod(activeClosure.mulai, activeClosure.selesai)}
                  </p>
                </div>

                <div>
                  <p className="text-red-500/70">Booking Terdampak</p>
                  <p className="font-medium text-red-700 mt-1">
                    {activeClosure.affectedBookings} booking
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
  )
}
