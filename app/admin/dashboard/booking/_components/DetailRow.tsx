import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

export default function DetailRow({
  icon: Icon,
  label,
  value
}: {
  icon: LucideIcon
  label: string
  value: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-lg bg-[#F1F4EE] p-2 text-[#286044]">
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        <div className="text-sm font-medium text-[#34483A]">{value}</div>
      </div>
    </div>
  )
}
