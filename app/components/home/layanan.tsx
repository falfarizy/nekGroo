import { SERVICES } from "@/app/(site)/appointment/_components/formK/listServices"
import { hargaKitten } from "@/app/(site)/appointment/_components/formK/listServices"
import CheckIcon from "../icons/checkIcon"

function LayananCard({id,
    paket,
    harga,
    layanan,
}: {id:string,
    paket:string,
    harga:string,
    layanan:string[],}) {
    return(
        <div 
            className={`flex flex-col justify-between h-[368] w-[340] rounded-[18] px-6 py-6 text-black border-2 border-gray-300 ${id === "lengkap" ? "bg-[#2E6847] text-white": "bg-white"}`}>
            {id === "lengkap" && (
                <div className="flex justify-end">
                    <div className="flex w-[85] h-[28] items-center justify-center bg-[#DDEA9D] text-[#1D4734] rounded-[100] text-[9px] font-bold font-dmsans">
                        <span className="text-center">REKOMENDASI</span>
                    </div>
                </div>
            )}
            <h1 className="text-[25px] font-fraunces">{paket}</h1>
            <div className="flex flex-col gap-1">
                <span className={`text-[13px] font-dmsans ${id === "lengkap" ? "text-[#DDEA9D]": "text-gray-500"}`}>Adult</span>
                <span className="text-[23px] font-dmsans font-bold">{harga}</span>
                <span className={`text-[13px] font-dmsans ${id === "lengkap" ? "text-[#DDEA9D]": "text-gray-500"}`}>
                    Kitten: <span className={`font-bold ${id === "lengkap" ? "text-white" : "text-green-800"}`}>{hargaKitten(harga)}</span>
                </span>
            </div>
            <hr className="border-[1.5] border-gray-200 my-2"/>
            <ul className="list-inside text-[13px] leading-10">
                {layanan.map((items, index) => (
                    <li key={index} className="flex items-center gap-4">
                        <CheckIcon classname={id === "lengkap" ? "text-[#DDEA9D]" : "text-black"}/>{items}</li>
                ))}
            </ul>
        </div>
    )
}

export default function Layanan() {
    return(
        <div className="flex flex-col gap-4 px-6 py-8 mt-6">
            <h2 className="font-fraunces text-[28px] text-black">Layanan Kami</h2>
            <div className="mx-auto grid min-h-screen w-full max-w-[720] grid-cols-1 content-center justify-items-center gap-4 md:min-h-0 md:grid-cols-2 lg:max-w-none lg:grid-cols-4">
                {SERVICES.map((items) => 
                    <LayananCard
                        key={items.id}
                        id={items.id}
                        paket={items.paket}
                        harga={items.harga}
                        layanan={items.layanan}
                    />
                )}
            </div>
        </div>
    )
}