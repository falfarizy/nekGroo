import { Suspense } from "react"
import { connection } from "next/server"

import BookingTerbaruSection from "@/app/admin/dashboard/_components/BookingTerbaruSection"
import DashboardHeader from "@/app/admin/dashboard/_components/DashboardHeader"
import DashboardSkeleton from "@/app/admin/dashboard/_components/DashboardSkeleton"
import GroomingHariIniSection from "@/app/admin/dashboard/_components/GroomingHariIniSection"
import HighlightBanner from "@/app/admin/dashboard/_components/HighlightBanner"
import StatsGrid from "@/app/admin/dashboard/_components/StatsGrid"
import { getDashboardData } from "@/app/admin/dashboard/_components/getDashboardData"

async function DashboardContent() {
  await connection()

  const {
    today,
    totalBooking,
    bookingHariIni,
    totalPelanggan,
    totalProduk,
    todayBookings,
    bookings
  } = await getDashboardData()

  return (
    <div className="space-y-8">
      <DashboardHeader date={today} />

      <StatsGrid
        totalBooking={totalBooking}
        bookingHariIni={bookingHariIni}
        totalPelanggan={totalPelanggan}
        totalProduk={totalProduk}
      />

      <HighlightBanner bookingHariIni={bookingHariIni} />

      <GroomingHariIniSection today={today} bookings={todayBookings} />

      <BookingTerbaruSection bookings={bookings} />
    </div>
  )
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  )
}
