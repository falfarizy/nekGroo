export default function StatusBadge({
  status
}: {
  status: "pending" | "scheduled" | "canceled" | string
}) {
  const statusMap: Record<string, { label: string; className: string; dotClassName: string }> = {
    pending: {
      label: "Menunggu Verifikasi",
      className: "bg-amber-50 text-amber-700",
      dotClassName: "bg-amber-500"
    },
    scheduled: {
      label: "Terjadwal",
      className: "bg-[#EAF1E6] text-[#286044]",
      dotClassName: "bg-[#4D875F]"
    },
    canceled: {
      label: "Dibatalkan",
      className: "bg-[#FCE8E6] text-[#B44C46]",
      dotClassName: "bg-[#C65A53]"
    }
  }

  const current = statusMap[status] ?? {
    label: status,
    className: "bg-gray-100 text-gray-600",
    dotClassName: "bg-gray-400"
  }

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${current.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dotClassName}`} />
      {current.label}
    </span>
  )
}
