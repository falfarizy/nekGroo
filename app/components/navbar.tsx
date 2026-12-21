import { FloatingMenu } from "@/app/components/burgerMenu"
import Link from "next/link"

export function Navbar() {
    return (
        <nav
            aria-label="Navigasi utama"
            className="fixed bottom-4 left-1/2 z-50 flex w-[min(76vw,290px)] -translate-x-1/2 items-center justify-between gap-2 rounded-full border border-white/15 bg-[#1D4734]/95 px-3.5 py-1.5 shadow-2xl backdrop-blur-md sm:bottom-6 sm:w-[420px] sm:px-5 sm:py-2"
        >
            <Link
                className="pl-1 font-fraunces text-lg font-bold tracking-tight text-white sm:text-xl"
                href="/"
            >
                NekGroo
            </Link>

            <div className="flex items-center gap-2">
                <Link
                    className="whitespace-nowrap rounded-full bg-[#DDEA9D] px-4 py-2 font-dmsans text-xs font-bold text-[#1D4734] transition active:scale-[0.98] hover:bg-[#d2e286] sm:px-5 sm:text-sm"
                    href="/appointment"
                >
                    Booking
                </Link>
                <FloatingMenu />
            </div>
        </nav>
    )
}
