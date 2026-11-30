import { Plus, RefreshCw } from "lucide-react"
import { initialForm, type TokoForm } from "./tokoTypes"

export default function TokoPageHeader({ loadClosures, fetching, setError, setForm, setModal }: { loadClosures: () => void; fetching: boolean; setError: (value: string) => void; setForm: (form: TokoForm) => void; setModal: (value: boolean) => void }) {
  return (
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#78917C] font-medium">
            NEKGROO / TOKO
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Pengaturan Toko
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Atur periode operasional dan penutupan toko.
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={loadClosures}
            disabled={fetching}
            className="flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition disabled:opacity-50"
          >
            <RefreshCw size={16} className={fetching ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => {
              setError("")
              setForm(initialForm)
              setModal(true)
            }}
            className="flex items-center gap-2 bg-[#286044] text-white px-5 py-3 rounded-xl hover:bg-[#214B36] transition shadow-sm"
          >
            <Plus size={18} />
            Jadwalkan Tutup
          </button>
        </div>
      </header>
  )
}
