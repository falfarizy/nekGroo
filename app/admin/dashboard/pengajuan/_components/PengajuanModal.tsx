import { AlertCircle, CheckCircle2, LoaderCircle, X, XCircle } from "lucide-react"
import { formatDate } from "./pengajuanTypes"
import JenisBadge from "./JenisBadge"

export default function PengajuanModal({ selected, action, processing, error, closeModal, handleReview }: { selected: import("./pengajuanTypes").Pengajuan; action: import("./pengajuanTypes").ReviewAction; processing: boolean; error: string; closeModal: () => void; handleReview: () => void }) {
  return (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-7">
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <div
                                    className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${
                                        action === "disetujui"
                                            ? "bg-green-50 text-green-600"
                                            : "bg-red-50 text-red-500"
                                    }`}
                                >
                                    {action === "disetujui" ? (
                                        <CheckCircle2 size={24} />
                                    ) : (
                                        <XCircle size={24} />
                                    )}
                                </div>
                                <h2 className="font-serif text-xl text-[#214B36]">
                                    {action === "disetujui"
                                        ? "Setujui Pengajuan"
                                        : "Tolak Pengajuan"}
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Pastikan detail pengajuan sudah benar.
                                </p>
                            </div>
                            <button
                                onClick={closeModal}
                                disabled={processing}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mb-5 space-y-3 rounded-xl bg-[#F7F5EC] p-4 text-sm">
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">ID Pengajuan</span>
                                <span className="font-semibold text-[#286044]">
                                    #{selected.idPengajuan}
                                </span>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">Customer</span>
                                <span className="text-right font-medium text-gray-700">
                                    {selected.customerName}
                                </span>
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">Jenis</span>
                                <JenisBadge jenis={selected.jenis} />
                            </div>
                            <div className="flex justify-between gap-4">
                                <span className="text-gray-500">Jadwal saat ini</span>
                                <span className="text-right font-medium text-gray-700">
                                    {formatDate(selected.jadwalSaatIni)}
                                </span>
                            </div>
                            {selected.jenis === "reschedule" && (
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">Jadwal diminta</span>
                                    <span className="text-right font-medium text-[#286044]">
                                        {formatDate(selected.tanggalReschedule)}
                                    </span>
                                </div>
                            )}
                            <div className="border-t border-[#E9E5D9] pt-3">
                                <span className="mb-2 block text-gray-500">Kucing</span>
                                <div className="flex flex-wrap gap-2">
                                    {selected.cats.map((cat, index) => (
                                        <span
                                            key={index}
                                            className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#286044]"
                                        >
                                            {cat.name} — {cat.service}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="border-t border-[#E9E5D9] pt-3">
                                <span className="mb-2 block text-gray-500">Alasan customer</span>
                                <p className="text-gray-700">{selected.alasan}</p>
                            </div>
                        </div>

                        <p className="mb-5 rounded-xl bg-[#F1F4EE] p-3 text-xs leading-5 text-[#526D59]">
                            {action === "disetujui"
                                ? selected.jenis === "reschedule"
                                    ? "Jadwal booking akan diperbarui ke tanggal yang diminta dan slot disesuaikan otomatis."
                                    : "Booking akan dibatalkan dan slotnya dibebaskan."
                                : "Pengajuan ditolak. Jadwal dan status booking tidak berubah."}
                        </p>

                        {error && (
                            <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                                <AlertCircle size={18} />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={processing}
                                className="flex-1 rounded-xl border border-[#E9E5D9] p-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                                Kembali
                            </button>
                            <button
                                type="button"
                                onClick={handleReview}
                                disabled={processing}
                                className={`flex flex-1 items-center justify-center gap-2 rounded-xl p-3 text-sm font-medium text-white transition disabled:opacity-50 ${
                                    action === "disetujui"
                                        ? "bg-green-700 hover:bg-green-800"
                                        : "bg-red-600 hover:bg-red-700"
                                }`}
                            >
                                {processing ? (
                                    <>
                                        <LoaderCircle size={17} className="animate-spin" />
                                        Memproses...
                                    </>
                                ) : action === "disetujui" ? (
                                    <>
                                        <CheckCircle2 size={17} />
                                        Setujui
                                    </>
                                ) : (
                                    <>
                                        <XCircle size={17} />
                                        Tolak
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
  )
}
