
import { Suspense } from "react"
import { connection } from "next/server"
import {
  CalendarDays,
  Clock,
  PawPrint,
  Scissors,
  CalendarCheck2,
  ArrowUpRight,
  CalendarClock
} from "lucide-react"
import { db } from "@/app/db"
import {
  booking,
  pelanggan,
  detailBooking,
  kucing,
  grooming
} from "@/app/db/schema"
import { eq, asc } from "drizzle-orm"

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, "0")
  const day = String(today.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  })
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    scheduled: "bg-[#EAF1E6] text-[#286044] border-[#D6E5D2]",
    canceled: "bg-[#FCE8E6] text-[#B44C46] border-[#F5D2CE]"
  }

  const labels: Record<string, string> = {
    scheduled: "Terjadwal",
    canceled: "Dibatalkan"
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
              : "bg-gray-400"
        }`}
      />

      {labels[status] ?? status}
    </span>
  )
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconBg,
  iconColor
}: {
  title: string
  value: number
  description: string
  icon: React.ElementType
  iconBg: string
  iconColor: string
}) {
  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-[#214B36]/5 hover:-translate-y-1">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#7A857B]">
            {title}
          </p>

          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">
            {value.toLocaleString("id-ID")}
          </h2>
        </div>

        <div className={`p-3.5 rounded-2xl ${iconBg} ${iconColor}`}>
          <Icon size={24} strokeWidth={1.8} />
        </div>
      </div>

      <p className="text-xs text-[#929B92] mt-5 pt-4 border-t border-[#F1EEE6]">
        {description}
      </p>
    </div>
  )
}

async function JadwalContent() {
  await connection()

  const [bookings, customers, details] = await Promise.all([
    db
      .select()
      .from(booking)
      .where(eq(booking.status, "scheduled"))
      .orderBy(asc(booking.jadwal)),

    db.select().from(pelanggan),

    db
      .select({
        detail: detailBooking,
        kucing: kucing,
        grooming: grooming
      })
      .from(detailBooking)
      .leftJoin(
        kucing,
        eq(detailBooking.idKucing, kucing.idKucing)
      )
      .leftJoin(
        grooming,
        eq(detailBooking.idGrooming, grooming.idGrooming)
      )
  ])

  const today = getTodayDate()

  const bookingData = bookings.map(item => ({
    ...item,
  bookingCode: `BK-${String(item.idBooking).padStart(4, "0")}`,

  pelanggan:
    customers.find(
      customer => customer.idPelanggan === item.idPelanggan
    ) ?? null,

  detailBooking: details
    .filter(detail => detail.detail.idBooking === item.idBooking)
    .map(detail => ({
      ...detail.detail,
      kucing: detail.kucing
    }))
}))

  const todayBookings = bookingData.filter(
    item => item.jadwal === today
  )

  const upcomingBookings = bookingData.filter(
    item => item.jadwal > today
  )

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-wide text-[#78917C]">
            NEKGROO / JADWAL
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Jadwal Grooming
          </h1>

          <p className="text-sm text-[#7A857B] mt-3">
            Pantau dan kelola seluruh jadwal grooming pelanggan.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-3 bg-white border border-[#E9E5D9] rounded-xl text-sm text-[#526D59]">
          <CalendarDays size={18} />
          <span>{formatDate(today)}</span>
        </div>
      </section>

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

      <section className="relative overflow-hidden bg-[#214B36] rounded-3xl p-6 sm:p-8 text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-[#D5E5D2] text-sm">
              <Scissors size={18} />
              <span>Grooming Schedule</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif mt-3">
              Jadwal teratur, pelayanan lebih baik.
            </h2>

            <p className="text-sm text-[#D5E5D2] mt-3 leading-relaxed">
              Pastikan setiap booking tercatat dengan baik agar
              pelayanan grooming berjalan lancar dan terorganisir.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white/10 border border-white/10 rounded-2xl p-5 min-w-[220px]">
            <div className="bg-[#DCE9D5] text-[#214B36] rounded-xl p-3">
              <CalendarDays size={24} />
            </div>

            <div>
              <p className="text-sm text-[#D5E5D2]">
                Jadwal hari ini
              </p>

              <p className="text-3xl font-semibold mt-1">
                {todayBookings.length}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute -right-16 -bottom-24 w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute -right-8 -top-20 w-48 h-48 rounded-full bg-white/5" />
      </section>

      <section className="bg-white rounded-2xl border border-[#E9E5D9] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-6 border-b border-[#EEECE5]">
          <div>
            <h2 className="text-xl font-serif text-[#214B36]">
              Daftar Jadwal
            </h2>

            <p className="text-sm text-[#929B92] mt-1">
              Seluruh pemesanan yang masih berstatus terjadwal.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#78917C]">
            <CalendarCheck2 size={16} />
            <span>{bookings.length} booking aktif</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F5EC] text-[#526D59]">
              <tr>
                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Kode Booking
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Pelanggan
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Kucing
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Layanan
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Jadwal
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {bookingData.map(item => (
                <tr
                  key={item.idBooking}
                  className={`border-t border-[#F1EEE6] transition-colors hover:bg-[#FAFAF7] ${
                    item.jadwal === today ? "bg-[#FCFBF5]" : ""
                  }`}
                >
                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-[#286044]">
                        {item.bookingCode}
                      </span>

                      {item.jadwal === today && (
                        <span className="text-[10px] uppercase tracking-wide text-[#A47743] font-semibold">
                          Hari ini
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-medium text-[#34483A]">
                      {item.pelanggan?.nama ?? "Pelanggan tidak ditemukan"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2 text-[#526D59]">
                      <PawPrint
                        size={16}
                        className="text-[#78917C] shrink-0 mt-0.5"
                      />

                      <span>
                        {item.detailBooking
                          .map(detail => detail.kucing?.nama)
                          .filter(Boolean)
                          .join(", ") || "-"}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2 text-[#526D59]">
                      <Scissors
                        size={16}
                        className="text-[#78917C] shrink-0 mt-0.5"
                      />

                      <span>
                        {item.detailBooking
                          .map(detail => detail.grooming?.jenis)
                          .filter(Boolean)
                          .join(", ") || "-"}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-[#647166]">
                      <CalendarDays
                        size={15}
                        className="text-[#78917C]"
                      />

                      {formatDate(item.jadwal)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))}

              {bookingData.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="bg-[#F7F5EC] p-4 rounded-2xl">
                        <CalendarDays
                          size={28}
                          className="text-[#78917C]"
                        />
                      </div>

                      <p className="font-medium text-[#526D59]">
                        Belum ada jadwal grooming
                      </p>

                      <p className="text-sm text-[#929B92]">
                        Jadwal booking pelanggan akan tampil di sini.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-3 p-5 border-t border-[#EEECE5] bg-[#FCFBF8]">
          <p className="text-xs text-[#929B92]">
            Data jadwal diambil langsung dari database.
          </p>

          <div className="flex items-center gap-1 text-[#78917C]">
            <ArrowUpRight size={16} />
            <span className="text-xs font-medium">
              NekGroo Admin
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function JadwalPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded" />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="h-36 bg-white rounded-2xl border border-[#E9E5D9]"
              />
            ))}
          </div>

          <div className="h-48 bg-gray-200 rounded-3xl" />

          <div className="h-64 bg-white rounded-2xl border border-[#E9E5D9]" />
        </div>
      }
    >
      <JadwalContent />
    </Suspense>
  )
}
