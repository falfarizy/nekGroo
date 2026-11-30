import { Ban, CalendarDays, CircleAlert, LoaderCircle, PawPrint, Plus, Store } from "lucide-react"
import { formatPeriod } from "./tokoTypes"
import StatusBadge from "./TokoStatusBadge"

export default function TokoHistoryTable({ closures, cancelled, fetchError, fetching, toggleClosure, toggleLoading, now, setError, setModal }: { closures: import("./tokoTypes").Closure[]; cancelled: import("./tokoTypes").Closure[]; fetchError: string; fetching: boolean; toggleClosure: (item: import("./tokoTypes").Closure) => void; toggleLoading: number | null; now: number; setError: (value: string) => void; setModal: (value: boolean) => void }) {
  return (
      <section className="bg-white border border-[#E9E5D9] rounded-2xl overflow-hidden shadow-sm">

        <div className="p-5 sm:p-6 border-b border-[#E9E5D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif text-[#214B36]">
              Riwayat Penutupan Toko
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Seluruh periode penutupan toko.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-[#F7F5EC] px-3 py-2 rounded-lg text-[#526D59]">
              {closures.length} data
            </span>

            <span className="bg-gray-50 px-3 py-2 rounded-lg text-gray-500">
              {cancelled.length} dibatalkan
            </span>
          </div>
        </div>

        {fetchError && (
          <div className="p-5">
            <div className="flex items-center gap-3 bg-red-50 text-red-700 rounded-xl p-4 text-sm">
              <CircleAlert size={20} />
              {fetchError}
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F5EC] text-[#526D59]">
              <tr>
                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Tanggal Tutup
                </th>

                <th className="px-5 py-4 font-medium">
                  Alasan
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Booking Terdampak
                </th>

                <th className="px-5 py-4 font-medium">
                  Status
                </th>

                <th className="px-5 py-4 font-medium">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {fetching ? (
                <tr>
                  <td colSpan={5} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <LoaderCircle size={30} className="animate-spin text-[#78917C]" />
                      <p>Memuat riwayat penutupan...</p>
                    </div>
                  </td>
                </tr>
              ) : [...closures]
                .sort(
                  (a, b) =>
                    new Date(b.mulai).getTime() -
                    new Date(a.mulai).getTime()
                )
                .map(item => (
                  <tr
                    key={item.idPenutupan}
                    className="border-t border-[#F0EEE7] hover:bg-[#FAFAF8] transition-colors"
                  >
                    <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-[#78917C]" />
                        {formatPeriod(item.mulai, item.selesai)}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-600 min-w-[180px]">
                      {item.alasan}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-2 ${
                        item.affectedBookings > 0
                          ? "text-amber-700"
                          : "text-gray-400"
                      }`}>
                        <PawPrint size={14} />
                        {item.affectedBookings} booking
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge item={item} now={now} />
                    </td>

                    <td className="px-5 py-4">
                      {item.aktif &&
                      new Date(item.selesai).getTime() > now ? (
                        <button
                          onClick={() => toggleClosure(item)}
                          disabled={toggleLoading === item.idPenutupan}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition text-xs font-medium disabled:opacity-50"
                        >
                          {toggleLoading === item.idPenutupan ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Ban size={15} />
                          )}

                          Batalkan
                        </button>
                      ) : (
                        <span className="text-gray-300 text-xs">
                          -
                        </span>
                      )}
                    </td>
                  </tr>
                ))}

              {!fetching && closures.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-[#F7F5EC] flex items-center justify-center">
                        <Store size={25} className="text-[#78917C]" />
                      </div>

                      <p className="font-medium text-gray-600">
                        Belum ada penutupan toko
                      </p>

                      <p className="text-sm text-gray-400">
                        Jadwal penutupan toko akan muncul di sini.
                      </p>

                      <button
                        onClick={() => {
                          setError("")
                          setModal(true)
                        }}
                        className="mt-2 inline-flex items-center gap-2 text-sm text-[#286044] font-medium hover:underline"
                      >
                        <Plus size={16} />
                        Jadwalkan penutupan
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-4 border-t border-[#E9E5D9] bg-[#FAFAF8]">
          <p className="text-xs text-gray-400">
            Menampilkan {closures.length} riwayat penutupan toko
          </p>
        </div>
      </section>
  )
}
