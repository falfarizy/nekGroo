import { CalendarDays, CheckCircle2, CircleAlert, LoaderCircle, Store, X } from "lucide-react"
import { getJakartaToday } from "@/app/lib/jakarta-date"
import { formatDate, type TokoForm } from "./tokoTypes"

export default function TokoModal({ form, setForm, loading, error, closeModal, handleSubmit, now }: { form: TokoForm; setForm: (form: TokoForm) => void; loading: boolean; error: string; closeModal: () => void; handleSubmit: (event: import("react").FormEvent) => void; now: number }) {
  return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-7 w-full max-w-lg animate-in fade-in zoom-in-95 duration-200">

            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#F1F4EE] text-[#286044] flex items-center justify-center mb-3">
                  <Store size={23} />
                </div>

                <h2 className="text-xl font-serif text-[#214B36]">
                  Jadwalkan Penutupan
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Tentukan tanggal toko tidak beroperasi.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={loading}
                className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Tanggal Tutup
                </label>

                <div className="relative mt-2">
                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />

                  <input
                    type="date"
                    required
                    min={getJakartaToday(new Date(now))}
                    value={form.tanggal}
                    onChange={e => setForm({
                      ...form,
                      tanggal: e.target.value
                    })}
                    className="w-full border text-black border-[#E9E5D9] rounded-xl p-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
                  />
                </div>

                <p className="text-xs text-gray-400 mt-2">
                  Toko akan tutup selama 1 hari pada tanggal tersebut (WIB).
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Alasan Penutupan
                </label>

                <textarea
                  required
                  value={form.alasan}
                  onChange={e => setForm({
                    ...form,
                    alasan: e.target.value
                  })}
                  className="w-full border border-[#E9E5D9] text-black rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition resize-none"
                  rows={4}
                  placeholder="Contoh: Libur operasional, perawatan fasilitas, atau keperluan lainnya..."
                />

                <p className="text-xs text-gray-400 mt-2">
                  Alasan penutupan akan menjadi catatan administrasi.
                </p>
              </div>

              {form.tanggal && (
                <div className="bg-[#F7F5EC] rounded-xl p-4 space-y-2 text-sm">
                  <p className="font-medium text-[#214B36]">
                    Ringkasan Penutupan
                  </p>

                  <p className="text-gray-600">
                    <span className="text-gray-400">Tanggal:</span>{" "}
                    {formatDate(form.tanggal)}
                  </p>
                </div>
              )}

              {error && (
                <div className="flex gap-2 items-start bg-red-50 text-red-600 rounded-xl p-3 text-sm">
                  <CircleAlert size={18} className="shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={loading}
                  className="flex-1 border border-[#E9E5D9] rounded-xl p-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    !form.tanggal ||
                    !form.alasan.trim()
                  }
                  className="flex-1 bg-[#286044] text-white rounded-xl p-3 text-sm font-medium hover:bg-[#214B36] transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      Simpan Penutupan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
  )
}
