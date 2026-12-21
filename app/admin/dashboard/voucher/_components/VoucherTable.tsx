import { AlertCircle, ChevronRight, LoaderCircle, TicketPercent } from "lucide-react"
import AdminPagination from "@/app/admin/_components/AdminPagination"
import AdminSearchInput from "@/app/admin/_components/AdminSearchInput"
import { formatDiskon, type AdminVoucher } from "./voucherTypes"

function StatusBadge({ status }: { status: AdminVoucher["status"] }) {
  const isUsed = status === "used"
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
        isUsed
          ? "bg-gray-100 text-gray-600 border-gray-200"
          : "bg-green-50 text-green-700 border-green-100"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isUsed ? "bg-gray-400" : "bg-green-500"}`} />
      {isUsed ? "Sudah digunakan" : "Belum digunakan"}
    </span>
  )
}

export default function VoucherTable({
  search,
  setSearch,
  fetchError,
  fetching,
  filtered,
  pageItems,
  page,
  totalPages,
  setPage,
  loadVouchers,
  onSelect,
}: {
  search: string
  setSearch: (v: string) => void
  fetchError: string
  fetching: boolean
  filtered: AdminVoucher[]
  pageItems: AdminVoucher[]
  page: number
  totalPages: number
  setPage: (page: number) => void
  loadVouchers: () => void
  onSelect: (voucher: AdminVoucher) => void
}) {
  return (
    <section className="bg-white border border-[#E9E5D9] rounded-2xl overflow-hidden shadow-sm">
      <div className="p-5 sm:p-6 border-b border-[#E9E5D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif text-[#214B36]">Daftar Voucher</h2>
          <p className="text-sm text-gray-400 mt-1">Voucher loyalitas kucing (per 10x grooming).</p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <AdminSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari kode, kucing, atau pemilik..."
            className="w-full sm:w-80"
          />
        </div>
      </div>

      {fetchError && (
        <div className="p-5">
          <div className="flex gap-3 items-center rounded-xl bg-red-50 text-red-700 p-4 text-sm">
            <AlertCircle size={20} />
            <p>{fetchError}</p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F5EC] text-[#526D59]">
            <tr>
              <th className="px-5 py-4 font-medium">Kode Voucher</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Diskon</th>
              <th className="px-5 py-4 font-medium">Kucing</th>
              <th className="px-5 py-4 font-medium">Pemilik Ter-Sering</th>
              <th className="px-5 py-4 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {fetching ? (
              <tr>
                <td colSpan={6} className="p-16 text-center">
                  <div className="flex flex-col items-center gap-3 text-gray-400">
                    <LoaderCircle size={30} className="animate-spin text-[#78917C]" />
                    <p>Memuat data voucher...</p>
                  </div>
                </td>
              </tr>
            ) : (
              pageItems.map((v) => (
                <tr key={v.idVoucher} className="border-t border-[#F0EEE7] hover:bg-[#FAFAF8] transition-colors">
                  <td className="px-5 py-4">
                    <span className="font-semibold text-[#286044]">{v.kodeVoucher}</span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-gray-700">
                    {formatDiskon(v.tipeDiskon, v.nilaiDiskon)}
                  </td>
                  <td className="px-5 py-4">
                    {v.kucing ? (
                      <div>
                        <div className="font-medium text-gray-700">{v.kucing.nama}</div>
                        <div className="text-xs text-gray-400 mt-1">{v.kucing.hitungKunjungan}x grooming</div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    {v.pemilikTerSering ? (
                      <div>
                        <div className="font-medium text-gray-700">{v.pemilikTerSering.nama}</div>
                        <div className="text-xs text-gray-400 mt-1">{v.pemilikTerSering.phone}</div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onSelect(v)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#286044] hover:underline"
                    >
                      Lihat detail
                      <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}

            {!fetching && pageItems.length === 0 && (
              <tr>
                <td colSpan={6} className="p-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-[#F7F5EC] flex items-center justify-center">
                      <TicketPercent size={25} className="text-[#78917C]" />
                    </div>
                    <p className="font-medium text-gray-600">Voucher tidak ditemukan</p>
                    <p className="text-sm text-gray-400">Tidak ada data yang cocok dengan pencarian.</p>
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
        label="voucher"
        onPageChange={setPage}
      />
    </section>
  )
}
