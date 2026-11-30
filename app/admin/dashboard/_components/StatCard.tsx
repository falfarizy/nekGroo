import type { ElementType } from "react"

export interface StatCardProps {
  title: string
  value: number
  icon: ElementType
  description: string
  iconBg: string
  iconColor: string
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconBg,
  iconColor
}: StatCardProps) {
  return (
    <div className="group bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-[#214B36]/5 hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#7A857B]">
            {title}
          </p>

          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">
            {value.toLocaleString("id-ID")}
          </h2>
        </div>

        <div className={`p-3.5 rounded-2xl ${iconBg} ${iconColor}`}>
          <Icon size={24} strokeWidth={1.8} />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-5 pt-4 border-t border-[#F1EEE6]">
        <span className="text-xs text-[#849084]">
          {description}
        </span>
      </div>
    </div>
  )
}
