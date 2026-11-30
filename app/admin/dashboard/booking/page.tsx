
"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Search,
  X,
  Ban,
  CalendarDays,
  ClipboardList,
  Users,
  CheckCircle2,
  Clock,
  PawPrint,
  AlertCircle,
  LoaderCircle,
  RefreshCw
} from "lucide-react"

type Booking = {
  idBooking: number
  bookingCode?: string | null
  jadwal: string
  status: string
  pelanggan?: {
    nama?: string | null
    email?: string | null
  } | null
  detailBooking?: {
    kucing?: {
      nama?: string | null
    } | null
    grooming?: {
      jenis?: string | null
    } | null
  }[]
  pembayaran?: {
    status: string
    totalHarga: number | string
  } | null
}

function getBookingCode(booking: Booking) {
  return booking.bookingCode || `BK-${booking.idBooking}`
}

function formatDate(date: string) {
  const parsedDate = new Date(date)

  if (isNaN(parsedDate.getTime())) {
    return "-"
  }

  return parsedDate.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short"
  })
}

function StatusBadge({ status }: { status: string }) {
  const statusMap: Record<string, { label: string; style: string }> = {
    scheduled: {
      label: "Terjadwal",
      style: "bg-blue-50 text-blue-700 border-blue-100"
    },
    confirmed: {
      label: "Dikonfirmasi",
      style: "bg-green-50 text-green-700 border-green-100"
    },
    canceled: {
      label: "Dibatalkan",
      style: "bg-red-50 text-red-700 border-red-100"
    },
    cancelled: {
      label: "Dibatalkan",
      style: "bg-red-50 text-red-700 border-red-100"
    },
    completed: {
      label: "Selesai",
      style: "bg-gray-100 text-gray-600 border-gray-200"
    }
  }

  const current = statusMap[status] || {
    label: status,
    style: "bg-gray-100 text-gray-600 border-gray-200"
  }

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${current.style}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {current.label}
    </span>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
  description
}: {
  title: string
  value: number
  icon: typeof ClipboardList
  description: string
}) {
  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 hover:shadow-sm transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">
            {value}
          </h2>
          <p className="text-xs text-gray-400 mt-2">{description}</p>
        </div>

        <div className="p-3 rounded-xl bg-[#F1F4EE] text-[#286044]">
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}

export default function BookingPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Booking | null>(null)
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState("")
  const [fetchError, setFetchError] = useState("")

  async function loadBookings() {
    setFetching(true)
    setFetchError("")

    try {
      const response = await fetch("/api/admin/booking")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data booking")
      }

      setBookings(Array.isArray(data) ? data : [])
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Gagal mengambil data booking"
      )
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  async function handleCancel(e: React.FormEvent) {
    e.preventDefault()

    if (!selected) return

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/admin/booking", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          idBooking: selected.idBooking,
          alasan: reason
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal membatalkan booking")
      }

      setSelected(null)
      setReason("")
      await loadBookings()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return bookings.filter(booking => {
      const code = getBookingCode(booking).toLowerCase()
      const customer = booking.pelanggan?.nama?.toLowerCase() || ""
      const catNames = booking.detailBooking
        ?.map(item => item.kucing?.nama || "")
        .join(" ")
        .toLowerCase() || ""

      return (
        code.includes(keyword) ||
        customer.includes(keyword) ||
        catNames.includes(keyword)
      )
    })
  }, [bookings, search])

  const activeCount = bookings.filter(
    item => ["scheduled", "confirmed"].includes(item.status)
  ).length

  const cancelledCount = bookings.filter(
    item => ["canceled", "cancelled"].includes(item.status)
  ).length

  const todayCount = bookings.filter(item => {
    const bookingDate = new Date(item.jadwal)

    if (isNaN(bookingDate.getTime())) return false

    const today = new Date()

    return (
      bookingDate.getDate() === today.getDate() &&
      bookingDate.getMonth() === today.getMonth() &&
      bookingDate.getFullYear() === today.getFullYear()
    )
  }).length

  function closeModal() {
    if (loading) return

    setSelected(null)
    setReason("")
    setError("")
  }

  return (
    <div className="space-y-8 pb-10">

      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#78917C] font-medium">
            NEKGROO / BOOKING
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Manajemen Booking
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Pantau, cari, dan kelola pemesanan layanan grooming.
          </p>
        </div>

        <button
          onClick={loadBookings}
          disabled={fetching}
          className="inline-flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition disabled:opacity-50"
        >
          <RefreshCw size={16} className={fetching ? "animate-spin" : ""} />
          Refresh Data
        </button>
      </header>

      <section className="relative overflow-hidden rounded-2xl bg-[#214B36] text-white p-6 sm:p-8">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-sm text-green-100/70">
              Pengelolaan pemesanan
            </p>

            <h2 className="text-2xl sm:text-3xl font-serif mt-2">
              Semua booking dalam satu tempat.
            </h2>

            <p className="text-sm text-green-100/80 mt-3 max-w-lg leading-relaxed">
              Kelola jadwal grooming pelanggan dengan lebih mudah.
              Pastikan setiap pemesanan tercatat dengan baik.
            </p>
          </div>

          <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-white/10 items-center justify-center">
            <PawPrint size={40} className="text-[#D8E5D6]" />
          </div>
        </div>

        <div className="absolute -right-10 -bottom-20 opacity-10">
          <PawPrint size={200} />
        </div>
      </section>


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

      <section className="bg-white border border-[#E9E5D9] rounded-2xl overflow-hidden shadow-sm">

        <div className="p-5 sm:p-6 border-b border-[#E9E5D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif text-[#214B36]">
              Daftar Booking
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Daftar seluruh pemesanan pelanggan.
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari kode, pelanggan, atau kucing..."
              className="w-full border border-[#E9E5D9] bg-[#FAFAF8] rounded-xl pl-10 pr-4 py-3 outline-none text-sm focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
            />
          </div>
        </div>

        {fetchError && (
          <div className="p-5">
            <div className="flex gap-3 items-center rounded-xl bg-red-50 text-red-700 p-4 text-sm">
              <AlertCircle size={20} />
              <p>{fetchError}</p>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F5EC] text-[#526D59]">
              <tr>
                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Kode Booking
                </th>

                <th className="px-5 py-4 font-medium">
                  Pelanggan
                </th>

                <th className="px-5 py-4 font-medium">
                  Kucing
                </th>

                <th className="px-5 py-4 font-medium">
                  Jadwal
                </th>

                <th className="px-5 py-4 font-medium">
                  Status
                </th>

                <th className="px-5 py-4 font-medium">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {fetching ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <LoaderCircle size={30} className="animate-spin text-[#78917C]" />
                      <p>Memuat data booking...</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map(booking => (
                <tr
                  key={booking.idBooking}
                  className="border-t border-[#F0EEE7] hover:bg-[#FAFAF8] transition-colors"
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-[#286044]">
                      {getBookingCode(booking)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-700">
                      {booking.pelanggan?.nama || "Pelanggan tidak tersedia"}
                    </div>

                    <div className="text-xs text-gray-400 mt-1">
                      {booking.pelanggan?.email || "-"}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {booking.detailBooking?.length ? (
                        booking.detailBooking.map((item, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1.5 text-gray-600"
                          >
                            <PawPrint size={14} className="text-[#78917C]" />
                            {item.kucing?.nama || "-"}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={15} className="text-[#78917C]" />
                      {formatDate(booking.jadwal)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={booking.status} />
                  </td>

                  <td className="px-5 py-4">
                    {["scheduled", "confirmed"].includes(booking.status) ? (
                      <button
                        onClick={() => {
                          setSelected(booking)
                          setError("")
                        }}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition text-xs font-medium"
                      >
                        <Ban size={15} />
                        Batalkan
                      </button>
                    ) : (
                      <span className="text-gray-300 text-xs">
                        Tidak tersedia
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {!fetching && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-[#F7F5EC] flex items-center justify-center">
                        <ClipboardList size={25} className="text-[#78917C]" />
                      </div>

                      <p className="font-medium text-gray-600">
                        Booking tidak ditemukan
                      </p>

                      <p className="text-sm text-gray-400">
                        Tidak ada data yang cocok dengan pencarian.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-4 border-t border-[#E9E5D9] bg-[#FAFAF8]">
          <p className="text-xs text-gray-400">
            Menampilkan {filtered.length} dari {bookings.length} booking
          </p>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-7 w-full max-w-md animate-in fade-in zoom-in-95 duration-200">

            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mb-3">
                  <Ban size={24} />
                </div>

                <h2 className="text-xl font-serif text-[#214B36]">
                  Batalkan Booking
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Pastikan informasi booking sudah benar.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={loading}
                className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-[#F7F5EC] rounded-xl p-4 mb-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Kode Booking</span>
                <span className="font-semibold text-[#286044]">
                  {getBookingCode(selected)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Pelanggan</span>
                <span className="font-medium text-gray-700 text-right">
                  {selected.pelanggan?.nama || "-"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-gray-500">Jadwal</span>
                <span className="font-medium text-gray-700 text-right">
                  {formatDate(selected.jadwal)}
                </span>
              </div>

              <div className="border-t border-[#E9E5D9] pt-3">
                <span className="text-gray-500 block mb-2">
                  Kucing
                </span>

                <div className="flex flex-wrap gap-2">
                  {selected.detailBooking?.map((item, index) => (
                    <span
                      key={index}
                      className="bg-white rounded-lg px-3 py-1.5 text-[#286044] text-xs font-medium"
                    >
                      {item.kucing?.nama || "-"}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <form onSubmit={handleCancel} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Alasan Pembatalan
                </label>

                <textarea
                  required
                  minLength={3}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  rows={4}
                  className="w-full border border-[#E9E5D9] rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition resize-none"
                  placeholder="Tuliskan alasan pembatalan..."
                />

                <p className="text-xs text-gray-400 mt-2">
                  Alasan ini digunakan sebagai catatan pembatalan booking.
                </p>
              </div>

              {error && (
                <div className="flex gap-2 items-center bg-red-50 text-red-600 rounded-xl p-3 text-sm">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={loading}
                  className="flex-1 border border-[#E9E5D9] rounded-xl p-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Kembali
                </button>

                <button
                  type="submit"
                  disabled={loading || reason.trim().length < 3}
                  className="flex-1 bg-red-600 text-white rounded-xl p-3 text-sm font-medium hover:bg-red-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Ban size={17} />
                      Batalkan Booking
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
