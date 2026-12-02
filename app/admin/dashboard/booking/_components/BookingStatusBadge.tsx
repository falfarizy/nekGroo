export default function BookingStatusBadge({ status }: { status: string }) {
  const statusMap: Record<string, { label: string; style: string }> = {
    pending: {
      label: "Menunggu Verifikasi",
      style: "bg-amber-50 text-amber-700 border-amber-100"
    },
    scheduled: {
      label: "Terjadwal",
      style: "bg-blue-50 text-blue-700 border-blue-100"
    },
    confirmed: {
      label: "Dikonfirmasi",
      style: "bg-green-50 text-green-700 border-green-100"
    },
    canceled: {
      label: "Dibatalkan",
      style: "bg-red-50 text-red-700 border-red-100"
    },
    cancelled: {
      label: "Dibatalkan",
      style: "bg-red-50 text-red-700 border-red-100"
    },
    completed: {
      label: "Selesai",
      style: "bg-gray-100 text-gray-600 border-gray-200"
    }
  }

  const current = statusMap[status] || {
    label: status,
    style: "bg-gray-100 text-gray-600 border-gray-200"
  }

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${current.style}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {current.label}
    </span>
  )
}
