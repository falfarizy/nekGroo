
import Top from "@/app/components/home/top"
import Porto from "@/app/components/home/portfo"
import UserTestim from "@/app/components/home/userTestim"
import Layanan from "@/app/components/home/layanan"

export default function Home() {
    return(
        <div className="flex flex-col bg-[#E4E5DA]">
            <Top/>
            <Layanan/>
            <Porto/>
            <UserTestim/>
        </div>
    )
}