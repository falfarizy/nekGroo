import { Plus, RefreshCw } from "lucide-react"

export default function JastipPageHeader({ loadProducts, fetching, openCreate }: { loadProducts: () => void; fetching: boolean; openCreate: () => void }) {
  return (
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#78917C] font-medium">
            NEKGROO / JASTIP
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Manajemen Jastip
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Kelola produk, harga, dan persediaan barang Jastip.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadProducts}
            disabled={fetching}
            className="flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition disabled:opacity-50"
          >
            <RefreshCw size={16} className={fetching ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            className="flex items-center justify-center gap-2 bg-[#286044] text-white px-5 py-3 rounded-xl hover:bg-[#214B36] transition shadow-sm"
          >
            <Plus size={18} />
            Tambah Produk
          </button>
        </div>
      </header>
  )
}
