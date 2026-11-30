import { RefreshCw } from "lucide-react"

export default function PengajuanPageHeader({ loadItems, fetching }: { loadItems: () => void; fetching: boolean }) {
  return (
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-medium tracking-[0.2em] text-[#78917C]">
                        NEKGROO / PENGAJUAN
                    </p>
                    <h1 className="mt-2 font-serif text-3xl text-[#214B36] sm:text-4xl">
                        Persetujuan Pengajuan
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Tinjau dan proses permintaan ubah jadwal serta pembatalan dari customer.
                    </p>
                </div>

                <button
                    onClick={loadItems}
                    disabled={fetching}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9E5D9] bg-white px-4 py-3 text-sm text-[#286044] transition hover:bg-[#F7F5EC] disabled:opacity-50"
                >
                    <RefreshCw size={16} className={fetching ? "animate-spin" : ""} />
                    Refresh Data
                </button>
            </header>
  )
}
