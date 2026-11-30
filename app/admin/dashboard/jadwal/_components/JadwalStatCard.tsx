export default function JadwalStatCard({
  title,
  value,
  description,
  icon: Icon,
  iconBg,
  iconColor
}: {
  title: string
  value: number
  description: string
  icon: React.ElementType
  iconBg: string
  iconColor: string
}) {
  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-[#214B36]/5 hover:-translate-y-1">
      <div className="flex items-center justify-between gap-4">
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

      <p className="text-xs text-[#929B92] mt-5 pt-4 border-t border-[#F1EEE6]">
        {description}
      </p>
    </div>
  )
}
