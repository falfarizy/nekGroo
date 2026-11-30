import {FloatingMenu} from "@/app/components/burgerMenu"
import Link from "next/link"

export function Navbar() {
    return (
            <nav className="fixed z-50 bottom-6 left-1/2 -translate-x-1/2 flex flex-row items-center w-[350] lg:w-[450] bg-green-800 rounded-full py-2 px-6 shadow-2xl">
                <div className="basis-1/3">
                    <Link className="text-2xl font-bold" href="/">NekGroo</Link>
                </div>
                <div className="basis-2/3 flex items-center gap-3 justify-end">
                    <Link className="text-black font-bold bg-amber-100 rounded-full px-4 py-3 text-[14px]" href="/appointment">Book Now!</Link>
                    <FloatingMenu/>
                </div>
            </nav>
    )
}