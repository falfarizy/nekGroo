import { AlertTriangle, PawPrint } from "lucide-react"
import { formatClosurePeriod } from "@/app/lib/jakarta-date"

export default function ClosureNotice({ closureData }: { closureData: Array<{ idPenutupan: number; alasan: string; mulai: string | Date; selesai: string | Date; affectedBookings: number }> }) {
  return (
        <section className="bg-amber-50 border border-amber-100 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-xl bg-white text-amber-600">
              <AlertTriangle size={22} />
            </div>

            <div>
              <h2 className="text-xl font-serif text-[#214B36]">
                Penutupan Toko
              </h2>

              <p className="text-sm text-amber-700/70 mt-1">
                Jadwal pada tanggal berikutnya tidak tersedia untuk booking baru.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {closureData.map(item => (
              <div
                key={item.idPenutupan}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-amber-100 rounded-xl p-4"
              >
                <div>
                  <p className="font-medium text-[#214B36]">{item.alasan}</p>

                  <p className="text-xs text-amber-700/70 mt-1">
                    {formatClosurePeriod(item.mulai, item.selesai)}
                  </p>
                </div>

                <span className="shrink-0 inline-flex items-center gap-2 text-xs font-medium text-amber-700 bg-amber-50 px-3 py-2 rounded-lg">
                  <PawPrint size={14} />
                  {item.affectedBookings} booking terdampak
                </span>
              </div>
            ))}
          </div>
        </section>
  )
}
