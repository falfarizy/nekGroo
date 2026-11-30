import { ClipboardList } from "lucide-react"

export default function BookingStatCard({
  title,
  value,
  icon: Icon,
  description
}: {
  title: string
  value: number
  icon: typeof ClipboardList
  description: string
}) {
  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 hover:shadow-sm transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">
            {value}
          </h2>
          <p className="text-xs text-gray-400 mt-2">{description}</p>
        </div>

        <div className="p-3 rounded-xl bg-[#F1F4EE] text-[#286044]">
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}
