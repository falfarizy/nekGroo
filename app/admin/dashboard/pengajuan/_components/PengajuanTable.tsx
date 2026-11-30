import { AlertCircle, CheckCircle2, Inbox, LoaderCircle } from "lucide-react"
import { filters, formatDate } from "./pengajuanTypes"
import JenisBadge from "./JenisBadge"
import StatusBadge from "./StatusBadge"

export default function PengajuanTable({ filter, setFilter, counts, fetchError, success, fetching, filtered, items, openReview }: { filter: import("./pengajuanTypes").Filter; setFilter: (value: import("./pengajuanTypes").Filter) => void; counts: { pending: number; disetujui: number; ditolak: number }; fetchError: string; success: string; fetching: boolean; filtered: import("./pengajuanTypes").Pengajuan[]; items: import("./pengajuanTypes").Pengajuan[]; openReview: (item: import("./pengajuanTypes").Pengajuan, nextAction: import("./pengajuanTypes").ReviewAction) => void }) {
  return (
            <section className="overflow-hidden rounded-2xl border border-[#E9E5D9] bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-[#E9E5D9] p-5 sm:p-6">
                    <div>
                        <h2 className="font-serif text-xl text-[#214B36]">Daftar Pengajuan</h2>
                        <p className="mt-1 text-sm text-gray-400">
                            Pengajuan terbaru ditampilkan lebih dulu.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {filters.map((item) => (
                            <button
                                key={item.value}
                                onClick={() => setFilter(item.value)}
                                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                                    filter === item.value
                                        ? "bg-[#214B36] text-white"
                                        : "bg-[#F7F5EC] text-[#526D59] hover:bg-[#EFEDE3]"
                                }`}
                            >
                                {item.label}
                                {item.value === "pending" && counts.pending > 0
                                    ? ` (${counts.pending})`
                                    : ""}
                            </button>
                        ))}
                    </div>
                </div>

                {fetchError && (
                    <div className="p-5">
                        <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            <AlertCircle size={20} />
                            <p>{fetchError}</p>
                        </div>
                    </div>
                )}

                {success && !fetchError && (
                    <div className="p-5">
                        <div className="flex items-center gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                            <CheckCircle2 size={20} />
                            <p>{success}</p>
                        </div>
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#F7F5EC] text-[#526D59]">
                            <tr>
                                <th className="whitespace-nowrap px-5 py-4 font-medium">ID</th>
                                <th className="px-5 py-4 font-medium">Customer</th>
                                <th className="px-5 py-4 font-medium">Jenis</th>
                                <th className="px-5 py-4 font-medium">Jadwal Saat Ini</th>
                                <th className="px-5 py-4 font-medium">Jadwal Diminta</th>
                                <th className="px-5 py-4 font-medium">Status</th>
                                <th className="px-5 py-4 font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fetching ? (
                                <tr>
                                    <td colSpan={7} className="p-16 text-center">
                                        <div className="flex flex-col items-center gap-3 text-gray-400">
                                            <LoaderCircle
                                                size={30}
                                                className="animate-spin text-[#78917C]"
                                            />
                                            <p>Memuat data pengajuan...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((item) => (
                                    <tr
                                        key={item.idPengajuan}
                                        className="border-t border-[#F0EEE7] transition-colors hover:bg-[#FAFAF8]"
                                    >
                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-[#286044]">
                                                #{item.idPengajuan}
                                            </span>
                                            <span className="mt-1 block text-xs text-gray-400">
                                                Booking #{item.idBooking}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="font-medium text-gray-700">
                                                {item.customerName}
                                            </div>
                                            <div className="mt-1 text-xs text-gray-400">
                                                {item.phone}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <JenisBadge jenis={item.jenis} />
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                            {formatDate(item.jadwalSaatIni)}
                                        </td>
                                        <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                            {item.jenis === "reschedule" ? (
                                                <span className="font-medium text-[#286044]">
                                                    {formatDate(item.tanggalReschedule)}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={item.status} />
                                        </td>
                                        <td className="px-5 py-4">
                                            {item.status === "pending" ? (
                                                item.bookingStatus === "expired" ? (
                                                    <span className="text-xs text-amber-600">
                                                        Booking kedaluwarsa
                                                    </span>
                                                ) : item.bookingStatus === "canceled" ? (
                                                    <span className="text-xs text-red-500">
                                                        Booking dibatalkan
                                                    </span>
                                                ) : (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() =>
                                                                openReview(item, "disetujui")
                                                            }
                                                            className="rounded-lg px-3 py-2 text-xs font-medium text-green-700 transition hover:bg-green-50"
                                                        >
                                                            Setujui
                                                        </button>
                                                        <button
                                                            onClick={() =>
                                                                openReview(item, "ditolak")
                                                            }
                                                            className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                                                        >
                                                            Tolak
                                                        </button>
                                                    </div>
                                                )
                                            ) : (
                                                <span className="text-xs text-gray-300">
                                                    Selesai
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}

                            {!fetching && filtered.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-16 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F5EC]">
                                                <Inbox size={25} className="text-[#78917C]" />
                                            </div>
                                            <p className="font-medium text-gray-600">
                                                Tidak ada pengajuan
                                            </p>
                                            <p className="text-sm text-gray-400">
                                                Belum ada pengajuan pada kategori ini.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-[#E9E5D9] bg-[#FAFAF8] px-5 py-4">
                    <p className="text-xs text-gray-400">
                        Menampilkan {filtered.length} dari {items.length} pengajuan
                    </p>
                </div>
            </section>
  )
}
