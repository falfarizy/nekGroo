import Image from "next/image"
export function Footer() {
    return (
        <div className="flex flex-col w-full pb-[120] bg-gray-950 px-[20] pt-[36]">
            <div className="">
                <p className="text-4xl">NekGroo</p>
                <p className="text-amber-50">Rumah rawat si meong. Perawatan hangat untuk anggota keluarga berbulu.</p>
            </div>
            <div className="mt-[40]">
                <span className="font-bold text-[14px]">Tetap Terhubung</span>
                <div className="text-[13px] mt-4 flex flex-col gap-2">
                    <div className="flex gap-2 items-center">
                        <Image src="/social/insta.svg" alt="insta" width={20} height={20} className="brightness-0 invert"/>
                        <span>@nekgroo_yk</span>
                    </div>
                    <div className="flex gap-2 items-center">
                        <Image src="/social/email.svg" alt="insta" width={20} height={20} className="brightness-0 invert"/>
                        <span>nekogrooming@gmail.com</span>
                    </div>
                    <div className="flex gap-2 items-center">
                        <Image src="/social/wa.svg" alt="insta" width={20} height={20} className="brightness-0 invert"/>
                        <span>+62 800-233-2389</span>
                    </div>
                </div>
            </div>
            <span className="mt-[15] text-[11px]">© 2026 nekGroo. Dibuat dengan sayang untuk si meong.</span>
        </div>
    )
}