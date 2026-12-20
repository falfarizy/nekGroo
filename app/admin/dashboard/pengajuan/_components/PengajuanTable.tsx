import { AlertCircle, CheckCircle2, Inbox, LoaderCircle } from "lucide-react"
import AdminPagination from "@/app/admin/_components/AdminPagination"
import AdminSearchInput from "@/app/admin/_components/AdminSearchInput"
import AdminTableHeader from "@/app/admin/_components/AdminTableHeader"
import { filters, formatDate } from "./pengajuanTypes"
import JenisBadge from "./JenisBadge"
import StatusBadge from "./StatusBadge"

export default function PengajuanTable({ filter, setFilter, search, setSearch, counts, fetchError, success, fetching, filtered, pageItems, page, totalPages, setPage, openReview }: { filter: import("./pengajuanTypes").Filter; setFilter: (value: import("./pengajuanTypes").Filter) => void; search: string; setSearch: (value: string) => void; counts: { pending: number; disetujui: number; ditolak: number }; fetchError: string; success: string; fetching: boolean; filtered: import("./pengajuanTypes").Pengajuan[]; pageItems: import("./pengajuanTypes").Pengajuan[]; page: number; totalPages: number; setPage: (page: number) => void; openReview: (item: import("./pengajuanTypes").Pengajuan, nextAction: import("./pengajuanTypes").ReviewAction) => void }) {
  return (
            <section className="overflow-hidden rounded-2xl border border-[#E9E5D9] bg-white shadow-sm">
                <AdminTableHeader
                    title="Daftar Pengajuan"
                    description="Pengajuan terbaru ditampilkan lebih dulu."
                >
                    <AdminSearchInput
                        value={search}
                        onChange={setSearch}
                        placeholder="Cari pelanggan, telepon, atau ID pengajuan..."
                        className="w-full sm:w-80"
                    />
                </AdminTableHeader>

                <div className="border-b border-[#E9E5D9] p-5 sm:p-6">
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
                                pageItems.map((item) => (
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
                                                item.bookingStatus === "canceled" ? (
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

                            {!fetching && pageItems.length === 0 && (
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

                <AdminPagination
                    page={page}
                    totalPages={totalPages}
                    totalRows={filtered.length}
                    label="pengajuan"
                    onPageChange={setPage}
                />
            </section>
  )
}
