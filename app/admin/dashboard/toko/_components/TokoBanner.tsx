import { PawPrint, Power, Store } from "lucide-react"
import { formatPeriod } from "./tokoTypes"

export default function TokoBanner({ activeClosure }: { activeClosure: import("./tokoTypes").Closure | null | undefined }) {
  return (
      <section className={`relative overflow-hidden rounded-2xl p-6 sm:p-8 text-white ${
        activeClosure ? "bg-[#8F4545]" : "bg-[#214B36]"
      }`}>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-sm text-white/70">
              Status operasional NekGroo
            </p>

            <h2 className="text-2xl sm:text-3xl font-serif mt-2">
              {activeClosure
                ? "Toko sedang tidak beroperasi."
                : "Toko siap melayani pelanggan."}
            </h2>

            <p className="text-sm text-white/80 mt-3 max-w-lg leading-relaxed">
              {activeClosure
                ? `Toko tutup pada ${formatPeriod(activeClosure.mulai, activeClosure.selesai)}.`
                : "Kelola periode penutupan toko untuk mengatur ketersediaan jadwal grooming pelanggan."}
            </p>
          </div>

          <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-white/10 items-center justify-center">
            {activeClosure ? (
              <Power size={40} className="text-white" />
            ) : (
              <Store size={40} className="text-[#D8E5D6]" />
            )}
          </div>
        </div>

        <div className="absolute -right-10 -bottom-20 opacity-10">
          <PawPrint size={200} />
        </div>
      </section>
  )
}
