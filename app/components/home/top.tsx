import Link from "next/link"

export default function Top() {
    return(
        <div className="min-h-[340px] px-6 pt-15 pb-10">
            <div className="flex flex-col gap-4 max-w-[900px]">
                <h1 className="text-[#233D31] font-fraunces text-[40px] lg:text-[64px] leading-[120%]">Grooming Kucing <br />Terpercaya di Yogyakarta</h1>
                <p className="text-[#737A70] font-dmsans text-[15px] lg:text-[20px] max-w-[700px]">Bukan sekadar mandi. Ini waktu istimewa si meong, dengan perawatan lembut dan penuh perhatian. Kamu juga bisa titip kebutuhan kucing tanpa booking grooming.</p>
                <div className="flex flex-wrap gap-3 mt-2">
                    <Link href="/appointment" className="inline-flex items-center justify-center rounded-full bg-green-800 px-6 py-3 font-dmsans text-sm font-semibold text-white hover:bg-green-900 transition">
                        Booking Grooming
                    </Link>
                    <Link href="/jastip" className="inline-flex items-center justify-center rounded-full border-2 border-green-800 px-6 py-3 font-dmsans text-sm font-semibold text-green-800 hover:bg-green-800 hover:text-white transition">
                        Pesan Jastip
                    </Link>
                </div>
            </div>
        </div>
    )
}