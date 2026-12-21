import Image from "next/image"
import Link from "next/link"

export function Footer() {
    return (
        <footer className="w-full bg-[#15241D] text-stone-200">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pt-12 pb-28 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                    <div className="space-y-3 md:col-span-5">
                        <p className="font-fraunces text-3xl font-semibold text-white">
                            NekGroo
                        </p>
                        <p className="max-w-sm font-dmsans text-sm leading-relaxed text-stone-300">
                            Rumah rawat si meong di Yogyakarta. Perawatan hangat, bersih, dan lembut untuk anggota keluarga berbulu.
                        </p>
                    </div>

                    <div className="space-y-3 md:col-span-3">
                        <span className="font-dmsans text-xs font-bold tracking-wider text-[#DDEA9D] uppercase">
                            Menu
                        </span>
                        <ul className="flex flex-col gap-2 font-dmsans text-sm text-stone-300">
                            <li>
                                <Link href="/" className="transition hover:text-white">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/appointment" className="transition hover:text-white">
                                    Booking Grooming
                                </Link>
                            </li>
                            <li>
                                <Link href="/jastip" className="transition hover:text-white">
                                    Pesan Jastip
                                </Link>
                            </li>
                            <li>
                                <Link href="/cancel" className="transition hover:text-white">
                                    Kelola Booking
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-3 md:col-span-4">
                        <span className="font-dmsans text-xs font-bold tracking-wider text-[#DDEA9D] uppercase">
                            Tetap Terhubung
                        </span>
                        <div className="flex flex-col gap-2.5 font-dmsans text-sm text-stone-300">
                            <div className="flex items-center gap-2.5">
                                <Image
                                    src="/social/insta.svg"
                                    alt="Instagram"
                                    width={18}
                                    height={18}
                                    className="brightness-0 invert"
                                />
                                <span>@nekgroo_yk</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Image
                                    src="/social/email.svg"
                                    alt="Email"
                                    width={18}
                                    height={18}
                                    className="brightness-0 invert"
                                />
                                <span>nekogrooming@gmail.com</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Image
                                    src="/social/wa.svg"
                                    alt="WhatsApp"
                                    width={18}
                                    height={18}
                                    className="brightness-0 invert"
                                />
                                <span>+62 800-233-2389</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-6">
                    <span className="font-dmsans text-xs text-stone-400">
                        © 2026 NekGroo. Dibuat dengan sayang untuk si meong.
                    </span>
                </div>
            </div>
        </footer>
    )
}
