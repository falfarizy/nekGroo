import { Inbox } from "lucide-react"

export default function PengajuanStatCard({
    title,
    value,
    icon: Icon,
    description
}: {
    title: string
    value: number
    icon: typeof Inbox
    description: string
}) {
    return (
        <div className="rounded-2xl border border-[#E9E5D9] bg-white p-5 transition-shadow hover:shadow-sm sm:p-6">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>
                    <h2 className="mt-3 text-3xl font-semibold text-[#214B36]">{value}</h2>
                    <p className="mt-2 text-xs text-gray-400">{description}</p>
                </div>
                <div className="rounded-xl bg-[#F1F4EE] p-3 text-[#286044]">
                    <Icon size={22} />
                </div>
            </div>
        </div>
    )
}
