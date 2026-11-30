import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

const styles: Record<BookingTerbaruItem["status"], string> = {
  scheduled: "bg-[#EAF1E6] text-[#286044]",
  canceled: "bg-[#FCE8E6] text-[#B44C46]",
  expired: "bg-amber-50 text-amber-700",
}

const dots: Record<BookingTerbaruItem["status"], string> = {
  scheduled: "bg-[#4D875F]",
  canceled: "bg-[#C65A53]",
  expired: "bg-amber-500",
}

const labels: Record<BookingTerbaruItem["status"], string> = {
  scheduled: "Terjadwal",
  canceled: "Dibatalkan",
  expired: "Kedaluwarsa",
}

export default function StatusBadge({
  status
}: {
  status: BookingTerbaruItem["status"]
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[status]}`} />
      {labels[status]}
    </span>
  )
}
