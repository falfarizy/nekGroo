import { RefreshCw } from "lucide-react"

export default function BookingPageHeader({ loadBookings, fetching }: { loadBookings: () => void; fetching: boolean }) {
  return (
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
  )
}
