export default function JadwalStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    scheduled: "bg-[#EAF1E6] text-[#286044] border-[#D6E5D2]",
    canceled: "bg-[#FCE8E6] text-[#B44C46] border-[#F5D2CE]",
    expired: "bg-amber-50 text-amber-700 border-amber-100"
  }

  const labels: Record<string, string> = {
    scheduled: "Terjadwal",
    canceled: "Dibatalkan",
    expired: "Kedaluwarsa"
  }

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
        styles[status] ?? "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "scheduled"
            ? "bg-[#4D875F]"
            : status === "canceled"
              ? "bg-[#C65A53]"
              : status === "expired"
                ? "bg-amber-500"
                : "bg-gray-400"
        }`}
      />

      {labels[status] ?? status}
    </span>
  )
}
