import Image from "next/image"
import Link from "next/link"

const QUICK_STEPS = [
    { step: "01", title: "Pilih Paket", desc: "Sesuai kebutuhan anabul" },
    { step: "02", title: "Tentukan Jadwal", desc: "Booking online tanpa antre" },
    { step: "03", title: "Si Meong Nyaman", desc: "Perawatan lembut & steril" },
]

export default function Top() {
    return (
        <section className="bg-[#E4E5DA]">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-6 pb-8 sm:px-6 sm:pt-10 sm:pb-12 lg:gap-10 lg:px-8 lg:pt-12">
                {/* Mobile-first compact top bar */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5">
                        <span className="font-fraunces text-[30px] font-bold tracking-tight text-[#1D4734]">
                            NekGroo
                        </span>
                    </div>
                    <Link
                        href="/cancel"
                        className="shrink-0 font-dmsans text-xs font-semibold text-[#233D31] underline decoration-[#233D31]/30 underline-offset-4 hover:decoration-[#233D31]"
                    >
                        Kelola Booking
                    </Link>
                </div>

                {/* Main Hero Bento */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-6">
                    {/* Primary Copy + Thumb-friendly Actions */}
                    <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#1D4734] p-6 text-white shadow-sm sm:p-8 lg:col-span-7 lg:p-10">
                        <div className="space-y-4">
                            <h1 className="font-fraunces text-[32px] leading-[1.12] font-semibold tracking-tight sm:text-5xl">
                                Rawat Si Meong Lebih Tenang &amp; Nyaman
                            </h1>
                            <p className="max-w-lg font-dmsans text-sm leading-relaxed text-stone-200 sm:text-base">
                                Grooming lembut bebas stres dengan alat steril. Butuh kebutuhan kucing mendadak? Bisa sekalian titip lewat layanan Jastip kami.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Link
                                href="/appointment"
                                className="flex items-center justify-between rounded-2xl bg-[#DDEA9D] px-5 py-4 text-[#1D4734] transition active:scale-[0.99] hover:bg-[#d2e286]"
                            >
                                <div>
                                    <p className="font-dmsans text-sm font-bold">
                                        Booking Grooming
                                    </p>
                                    <p className="font-dmsans text-xs text-[#1D4734]/80">
                                        Mulai Rp 35.000
                                    </p>
                                </div>
                                <span className="text-lg font-bold" aria-hidden="true">
                                    →
                                </span>
                            </Link>

                            <Link
                                href="/jastip"
                                className="flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-white transition active:scale-[0.99] hover:bg-white/15"
                            >
                                <div>
                                    <p className="font-dmsans text-sm font-bold">
                                        Pesan Jastip
                                    </p>
                                    <p className="font-dmsans text-xs text-stone-200">
                                        Titip pakan &amp; pasir
                                    </p>
                                </div>
                                <span className="text-lg font-bold" aria-hidden="true">
                                    →
                                </span>
                            </Link>
                        </div>
                    </div>

                    {/* Visual Card: Compact landscape on mobile, tall card on desktop */}
                    <div className="grid grid-cols-2 gap-3 lg:col-span-5 lg:grid-cols-1 lg:gap-4">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#EDF3E8] lg:aspect-auto lg:min-h-[240px] lg:flex-1">
                            <Image
                                src="/images/port/kucing1.jpeg"
                                alt="Kucing nyaman setelah grooming di NekGroo"
                                fill
                                priority
                                sizes="(max-width: 1024px) 48vw, 420px"
                                className="object-cover"
                            />
                        </div>

                        <div className="flex flex-col justify-between rounded-3xl border border-[#233D31]/10 bg-[#EDF3E8] p-4 sm:p-5">
                            <div className="flex items-center gap-2">
                                <div className="flex -space-x-2">
                                    {["kucing2.jpeg", "kucing3.jpeg", "kucing4.jpeg"].map((file, idx) => (
                                        <div
                                            key={file}
                                            className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-[#EDF3E8]"
                                        >
                                            <Image
                                                src={`/images/port/${file}`}
                                                alt={`Pelanggan kucing ${idx + 2}`}
                                                fill
                                                sizes="32px"
                                                className="object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                                <span className="font-dmsans text-xs font-bold text-[#1D4734]">
                                    5.0 ★
                                </span>
                            </div>

                            <div className="mt-3">
                                <p className="font-fraunces text-base leading-snug font-medium text-[#233D31] sm:text-lg">
                                    Penanganan sabar &amp; anti-stres
                                </p>
                                <p className="mt-0.5 font-dmsans text-xs text-[#5C6459]">
                                    Tanpa kandang berdesakan, cocok untuk kitten hingga dewasa.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3-Step Strip: Horizontal scroll on narrow phones, 3-col on sm+ */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
                    {QUICK_STEPS.map((item) => (
                        <div
                            key={item.step}
                            className="flex items-center gap-3.5 rounded-2xl border border-[#233D31]/10 bg-white/75 px-4 py-3"
                        >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDF3E8] font-dmsans text-xs font-bold text-[#1D4734]">
                                {item.step}
                            </span>
                            <div>
                                <p className="font-dmsans text-sm font-bold text-[#233D31]">
                                    {item.title}
                                </p>
                                <p className="font-dmsans text-xs text-[#5C6459]">
                                    {item.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
