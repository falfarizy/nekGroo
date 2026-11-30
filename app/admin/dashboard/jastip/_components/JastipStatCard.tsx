import type { LucideIcon } from "lucide-react"

export default function JastipStatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "normal"
}: {
  title: string
  value: number
  description: string
  icon: LucideIcon
  variant?: "normal" | "warning" | "danger"
}) {
  const iconStyles = {
    normal: "bg-[#F1F4EE] text-[#286044]",
    warning: "bg-amber-50 text-amber-600",
    danger: "bg-red-50 text-red-600"
  }

  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 hover:shadow-sm transition">
      <div className="flex justify-between items-start gap-4">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">
            {value}
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            {description}
          </p>
        </div>

        <div className={`p-3 rounded-xl ${iconStyles[variant]}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}
