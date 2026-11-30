import { AlertTriangle, CheckCircle2 } from "lucide-react"

export default function JastipStockSummary({ availableProducts, lowStock, emptyStock }: { availableProducts: number; lowStock: number; emptyStock: number }) {
  return (
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-green-50 text-green-700">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Produk dengan stok aman
              </p>

              <h3 className="text-xl font-semibold text-[#214B36] mt-1">
                {availableProducts} produk
              </h3>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Perlu perhatian
              </p>

              <h3 className="text-xl font-semibold text-[#214B36] mt-1">
                {lowStock + emptyStock} produk
              </h3>
            </div>
          </div>
        </div>
      </section>
  )
}
