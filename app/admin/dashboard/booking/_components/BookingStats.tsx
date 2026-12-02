import { Ban, CalendarDays, CheckCircle2, ClipboardList, Clock3 } from "lucide-react"
import StatCard from "./BookingStatCard"

export default function BookingStats({ bookings, activeCount, pendingCount, todayCount, cancelledCount }: { bookings: unknown[]; activeCount: number; pendingCount: number; todayCount: number; cancelledCount: number }) {
  return (
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard
          title="Total Booking"
          value={bookings.length}
          icon={ClipboardList}
          description="Semua pemesanan"
        />

        <StatCard
          title="Menunggu Verifikasi"
          value={pendingCount}
          icon={Clock3}
          description="Pembayaran perlu diperiksa"
        />

        <StatCard
          title="Terjadwal"
          value={activeCount}
          icon={CheckCircle2}
          description="Pembayaran sudah terverifikasi"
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
