import { CalendarCheck2, CalendarClock, Clock } from "lucide-react"
import StatCard from "./JadwalStatCard"

export default function JadwalStats({ bookings, todayBookings, upcomingBookings }: { bookings: unknown[]; todayBookings: unknown[]; upcomingBookings: unknown[] }) {
  return (
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <StatCard
          title="Total Booking Aktif"
          value={bookings.length}
          description="Seluruh booking dengan status terjadwal"
          icon={CalendarCheck2}
          iconBg="bg-[#EAF1E6]"
          iconColor="text-[#286044]"
        />

        <StatCard
          title="Booking Hari Ini"
          value={todayBookings.length}
          description="Pelanggan yang dijadwalkan hari ini"
          icon={Clock}
          iconBg="bg-[#F5EBDD]"
          iconColor="text-[#A47743]"
        />

        <StatCard
          title="Jadwal Mendatang"
          value={upcomingBookings.length}
          description="Pemesanan pada tanggal berikutnya"
          icon={CalendarClock}
          iconBg="bg-[#E9EDF5]"
          iconColor="text-[#536C99]"
        />
      </section>
  )
}
