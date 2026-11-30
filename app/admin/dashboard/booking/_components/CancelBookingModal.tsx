import { AlertCircle, Ban, LoaderCircle, X } from "lucide-react"
import { formatDate, getBookingCode } from "./bookingTypes"

export default function CancelBookingModal({ selected, reason, setReason, loading, error, handleCancel, closeModal }: { selected: import("./bookingTypes").Booking; reason: string; setReason: (value: string) => void; loading: boolean; error: string; handleCancel: (event: import("react").FormEvent) => void; closeModal: () => void }) {
  return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-7 w-full max-w-md animate-in fade-in zoom-in-95 duration-200">

            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mb-3">
                  <Ban size={24} />
                </div>

                <h2 className="text-xl font-serif text-[#214B36]">
                  Batalkan Booking
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Pastikan informasi booking sudah benar.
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

            <div className="bg-[#F7F5EC] rounded-xl p-4 mb-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Kode Booking</span>
                <span className="font-semibold text-[#286044]">
                  {getBookingCode(selected)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Pelanggan</span>
                <span className="font-medium text-gray-700 text-right">
                  {selected.pelanggan?.nama || "-"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Jadwal</span>
                <span className="font-medium text-gray-700 text-right">
                  {formatDate(selected.jadwal)}
                </span>
              </div>

              <div className="border-t border-[#E9E5D9] pt-3">
                <span className="text-gray-500 block mb-2">
                  Kucing
                </span>

                <div className="flex flex-wrap gap-2">
                  {selected.detailBooking?.map((item, index) => (
                    <span
                      key={index}
                      className="bg-white rounded-lg px-3 py-1.5 text-[#286044] text-xs font-medium"
                    >
                      {item.kucing?.nama || "-"}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleCancel} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Alasan Pembatalan
                </label>

                <textarea
                  required
                  minLength={3}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  rows={4}
                  className="w-full border border-[#E9E5D9] rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition resize-none"
                  placeholder="Tuliskan alasan pembatalan..."
                />

                <p className="text-xs text-gray-400 mt-2">
                  Alasan ini digunakan sebagai catatan pembatalan booking.
                </p>
              </div>

              {error && (
                <div className="flex gap-2 items-center bg-red-50 text-red-600 rounded-xl p-3 text-sm">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={loading}
                  className="flex-1 border border-[#E9E5D9] rounded-xl p-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Kembali
                </button>

                <button
                  type="submit"
                  disabled={loading || reason.trim().length < 3}
                  className="flex-1 bg-red-600 text-white rounded-xl p-3 text-sm font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Ban size={17} />
                      Batalkan Booking
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
  )
}
