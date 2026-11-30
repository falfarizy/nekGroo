import { PawPrint } from "lucide-react"

export default function BookingBanner() {
  return (
      <section className="relative overflow-hidden rounded-2xl bg-[#214B36] text-white p-6 sm:p-8">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-sm text-green-100/70">
              Pengelolaan pemesanan
            </p>

            <h2 className="text-2xl sm:text-3xl font-serif mt-2">
              Semua booking dalam satu tempat.
            </h2>

            <p className="text-sm text-green-100/80 mt-3 max-w-lg leading-relaxed">
              Kelola jadwal grooming pelanggan dengan lebih mudah.
              Pastikan setiap pemesanan tercatat dengan baik.
            </p>
          </div>

          <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-white/10 items-center justify-center">
            <PawPrint size={40} className="text-[#D8E5D6]" />
          </div>
        </div>

        <div className="absolute -right-10 -bottom-20 opacity-10">
          <PawPrint size={200} />
        </div>
      </section>
  )
}
