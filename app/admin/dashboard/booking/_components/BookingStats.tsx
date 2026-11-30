import { Ban, CalendarDays, CheckCircle2, ClipboardList } from "lucide-react"
import StatCard from "./BookingStatCard"

export default function BookingStats({ bookings, activeCount, todayCount, cancelledCount }: { bookings: unknown[]; activeCount: number; todayCount: number; cancelledCount: number }) {
  return (
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Booking"
          value={bookings.length}
          icon={ClipboardList}
          description="Semua pemesanan"
        />

        <StatCard
          title="Booking Aktif"
          value={activeCount}
          icon={CheckCircle2}
          description="Belum dibatalkan"
        />

        <StatCard
          title="Booking Hari Ini"
          value={todayCount}
          icon={CalendarDays}
          description="Jadwal hari ini"
        />

        <StatCard
          title="Dibatalkan"
          value={cancelledCount}
          icon={Ban}
          description="Booking yang dibatalkan"
        />
      </section>
  )
}
