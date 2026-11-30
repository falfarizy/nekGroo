import { Inbox, PawPrint } from "lucide-react"

export default function PengajuanBanner() {
  return (
            <section className="relative overflow-hidden rounded-2xl bg-[#214B36] p-6 text-white sm:p-8">
                <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-green-100/70">Persetujuan customer</p>
                        <h2 className="mt-2 font-serif text-2xl sm:text-3xl">
                            Putuskan pengajuan dengan cepat.
                        </h2>
                        <p className="mt-3 max-w-lg text-sm leading-relaxed text-green-100/80">
                            Jadwal booking baru berlaku setelah pengajuan disetujui. Pengajuan
                            yang ditolak tidak mengubah jadwal customer.
                        </p>
                    </div>
                    <div className="hidden h-20 w-20 items-center justify-center rounded-2xl bg-white/10 sm:flex">
                        <Inbox size={40} className="text-[#D8E5D6]" />
                    </div>
                </div>
                <div className="absolute -bottom-20 -right-10 opacity-10">
                    <PawPrint size={200} />
                </div>
            </section>
  )
}
