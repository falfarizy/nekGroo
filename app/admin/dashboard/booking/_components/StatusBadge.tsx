import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function StatusBadge({
  status
}: {
  status: BookingTerbaruItem["status"]
}) {
  const isScheduled = status === "scheduled"

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
        isScheduled
          ? "bg-[#EAF1E6] text-[#286044]"
          : "bg-[#FCE8E6] text-[#B44C46]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isScheduled ? "bg-[#4D875F]" : "bg-[#C65A53]"
        }`}
      />
      {isScheduled ? "Terjadwal" : "Dibatalkan"}
    </span>
  )
}
