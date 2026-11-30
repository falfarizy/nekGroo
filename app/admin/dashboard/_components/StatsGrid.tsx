import { CalendarDays, ClipboardList, Package, Users } from "lucide-react"

import StatCard from "@/app/admin/dashboard/_components/StatCard"

export interface StatsGridProps {
  totalBooking: number
  bookingHariIni: number
  totalPelanggan: number
  totalProduk: number
}

export default function StatsGrid({
  totalBooking,
  bookingHariIni,
  totalPelanggan,
  totalProduk
}: StatsGridProps) {
  const stats = [
    {
      title: "Total Booking",
      value: totalBooking,
      icon: ClipboardList,
      description: "Seluruh pemesanan",
      iconBg: "bg-[#EAF1E6]",
      iconColor: "text-[#286044]"
    },
    {
      title: "Booking Hari Ini",
      value: bookingHariIni,
      icon: CalendarDays,
      description: "Pemesanan pada hari ini",
      iconBg: "bg-[#F5EBDD]",
      iconColor: "text-[#A47743]"
    },
    {
      title: "Total Pelanggan",
      value: totalPelanggan,
      icon: Users,
      description: "Pelanggan terdaftar",
      iconBg: "bg-[#E9EDF5]",
      iconColor: "text-[#536C99]"
    },
    {
      title: "Produk Jastip",
      value: totalProduk,
      icon: Package,
      description: "Jenis produk terdaftar",
      iconBg: "bg-[#F4E8EF]",
      iconColor: "text-[#98627D]"
    }
  ]

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {stats.map(stat => (
        <StatCard key={stat.title} {...stat} />
      ))}
    </section>
  )
}
