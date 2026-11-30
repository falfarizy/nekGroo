
import { Suspense } from "react"
import { connection } from "next/server"
import {
  CalendarDays,
  ClipboardList,
  Package,
  Users,
  PawPrint,
  ArrowUpRight,
  Clock3
} from "lucide-react"
import { db } from "@/app/db"
import {
  booking,
  barangJastip,
  pelanggan,
  detailBooking,
  kucing
} from "@/app/db/schema"
import {
  count,
  desc,
  eq
} from "drizzle-orm"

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

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconBg,
  iconColor
}: {
  title: string
  value: number
  icon: React.ElementType
  description: string
  iconBg: string
  iconColor: string
}) {
  return (
    <div className="group bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:shadow-[#214B36]/5 hover:-translate-y-1">
      <div className="flex items-center justify-between">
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

      <div className="flex items-center gap-2 mt-5 pt-4 border-t border-[#F1EEE6]">
        <span className="text-xs text-[#849084]">
          {description}
        </span>
      </div>
    </div>
  )
}

async function DashboardContent() {
  await connection()

  const today = getTodayDate()

  const [
    totalBookingResult,
    bookingHariIniResult,
    totalProdukResult,
    totalPelangganResult,
    bookingTerbaru,
    customers,
    details
  ] = await Promise.all([
    db
      .select({ total: count() })
      .from(booking),

    db
      .select({ total: count() })
      .from(booking)
      .where(eq(booking.jadwal, today)),

    db
      .select({ total: count() })
      .from(barangJastip),

    db
      .select({ total: count() })
      .from(pelanggan),

    db
      .select()
      .from(booking)
      .orderBy(desc(booking.jadwal))
      .limit(5),

    db
      .select()
      .from(pelanggan),

    db
      .select({
        detail: detailBooking,
        kucing: kucing
      })
      .from(detailBooking)
      .leftJoin(
        kucing,
        eq(detailBooking.idKucing, kucing.idKucing)
      )
  ])

  const totalBooking = totalBookingResult[0]?.total ?? 0
  const bookingHariIni = bookingHariIniResult[0]?.total ?? 0
  const totalProduk = totalProdukResult[0]?.total ?? 0
  const totalPelanggan = totalPelangganResult[0]?.total ?? 0

  const bookingData = bookingTerbaru.map(item => ({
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

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium tracking-wide text-[#78917C]">
            NEKGROO / ADMIN
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Dashboard
          </h1>

          <p className="text-sm text-[#7A857B] mt-3">
            Selamat datang! Berikut ringkasan aktivitas NekGroo.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-3 bg-white border border-[#E9E5D9] rounded-xl text-sm text-[#526D59]">
          <CalendarDays size={18} />
          <span>{formatDate(today)}</span>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Booking"
          value={totalBooking}
          icon={ClipboardList}
          description="Seluruh pemesanan"
          iconBg="bg-[#EAF1E6]"
          iconColor="text-[#286044]"
        />

        <StatCard
          title="Booking Hari Ini"
          value={bookingHariIni}
          icon={CalendarDays}
          description="Pemesanan pada hari ini"
          iconBg="bg-[#F5EBDD]"
          iconColor="text-[#A47743]"
        />

        <StatCard
          title="Total Pelanggan"
          value={totalPelanggan}
          icon={Users}
          description="Pelanggan terdaftar"
          iconBg="bg-[#E9EDF5]"
          iconColor="text-[#536C99]"
        />

        <StatCard
          title="Produk Jastip"
          value={totalProduk}
          icon={Package}
          description="Jenis produk terdaftar"
          iconBg="bg-[#F4E8EF]"
          iconColor="text-[#98627D]"
        />
      </section>

      <section className="relative overflow-hidden bg-[#214B36] rounded-3xl p-6 sm:p-8 text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-[#D5E5D2] text-sm">
              <PawPrint size={18} />
              <span>Pengelolaan NekGroo</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif mt-3">
              Rawat dengan penuh perhatian.
            </h2>

            <p className="text-sm text-[#D5E5D2] mt-3 leading-relaxed">
              Pantau jadwal grooming, kelola pelanggan, dan pastikan
              setiap kucing mendapatkan pelayanan terbaik.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white/10 border border-white/10 rounded-2xl p-5 min-w-[220px]">
            <div className="bg-[#DCE9D5] text-[#214B36] rounded-xl p-3">
              <Clock3 size={24} />
            </div>

            <div>
              <p className="text-sm text-[#D5E5D2]">
                Booking hari ini
              </p>

              <p className="text-3xl font-semibold mt-1">
                {bookingHariIni}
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
              Booking Terbaru
            </h2>

            <p className="text-sm text-[#929B92] mt-1">
              Ringkasan lima pemesanan terbaru.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#78917C]">
            <ClipboardList size={16} />
            <span>{bookingData.length} data</span>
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
                  className="border-t border-[#F1EEE6] hover:bg-[#FAFAF7] transition-colors"
                >
                  <td className="px-5 py-4">
                    <span className="font-medium text-[#286044]">
                      {item.bookingCode}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-[#34483A]">
                      {item.pelanggan?.nama ?? "Pelanggan tidak ditemukan"}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-[#526D59]">
                      <PawPrint
                        size={15}
                        className="text-[#78917C] shrink-0"
                      />

                      <span>
                        {item.detailBooking
                          .map(detail => detail.kucing?.nama)
                          .filter(Boolean)
                          .join(", ") || "-"}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-[#647166]">
                    {formatDate(item.jadwal)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                        item.status === "scheduled"
                          ? "bg-[#EAF1E6] text-[#286044]"
                          : "bg-[#FCE8E6] text-[#B44C46]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.status === "scheduled"
                            ? "bg-[#4D875F]"
                            : "bg-[#C65A53]"
                        }`}
                      />

                      {item.status === "scheduled"
                        ? "Terjadwal"
                        : "Dibatalkan"}
                    </span>
                  </td>
                </tr>
              ))}

              {bookingData.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div className="bg-[#F7F5EC] p-4 rounded-2xl">
                        <ClipboardList
                          size={28}
                          className="text-[#78917C]"
                        />
                      </div>

                      <p className="font-medium text-[#526D59]">
                        Belum ada data booking
                      </p>

                      <p className="text-sm text-[#929B92]">
                        Pemesanan pelanggan akan tampil di sini.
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
            Data diambil langsung dari database.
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

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded" />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map(i => (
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
      <DashboardContent />
    </Suspense>
  )
}
