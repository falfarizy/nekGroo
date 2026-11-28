
import Top from "./components/home/top"
import Porto from "./components/home/portfo"
import UserTestim from "./components/home/userTestim"
export default function Home() {
    return(
        <div className="flex flex-col bg-[#E4E5DA]">
            <Top/>
            <Porto/>
            <UserTestim/>
        </div>
    )
}