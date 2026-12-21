import { useEffect, useMemo, useState, type FormEvent } from "react"
import { useAdminPage } from "@/app/admin/_components/useAdminPage"
import { getBookingCode, getBookingPayment } from "./bookingTypes"
import type { Booking } from "./bookingTypes"

export function useBookingPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Booking | null>(null)
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState("")
  const [fetchError, setFetchError] = useState("")
  const [verifyingId, setVerifyingId] = useState<number | null>(null)
  const [verificationError, setVerificationError] = useState("")

  async function fetchBookings() {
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

  async function loadBookings() {
    setFetching(true)
    setFetchError("")
    await fetchBookings()
  }

  useEffect(() => {
    let active = true

    fetch("/api/admin/booking")
      .then(async (response) => {
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Gagal mengambil data booking")
        }

        if (active) setBookings(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (active) {
          setFetchError(
            err instanceof Error ? err.message : "Gagal mengambil data booking"
          )
        }
      })
      .finally(() => {
        if (active) setFetching(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleCancel(e: FormEvent) {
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

  async function handleVerify(booking: Booking, action: "approve" | "reject") {
    const payment = getBookingPayment(booking)

    if (!payment?.idPembayaran) {
      setVerificationError("Data pembayaran tidak ditemukan")
      return
    }

    setVerifyingId(booking.idBooking)
    setVerificationError("")

    try {
      const response = await fetch("/api/admin/payment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idPembayaran: payment.idPembayaran,
          action
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal memverifikasi pembayaran")
      }

      await loadBookings()
    } catch (err) {
      setVerificationError(
        err instanceof Error ? err.message : "Gagal memverifikasi pembayaran"
      )
    } finally {
      setVerifyingId(null)
    }
  }

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    const matches = bookings.filter(booking => {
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

    // Booking yang sudah dilaporkan bayar dan menunggu verifikasi admin
    // harus muncul paling atas. Urutan dalam grup memakai waktu lapor bayar
    // terbaru, lalu ID booking terbesar sebagai fallback.
    const reportTime = (booking: Booking) => {
      const value = getBookingPayment(booking)?.waktuPembayaran
      if (!value) return 0

      const time = new Date(value).getTime()
      return Number.isNaN(time) ? 0 : time
    }

    return matches.sort((a, b) => {
      const aWaiting =
        a.status === "pending" &&
        getBookingPayment(a)?.status === "waiting_verification"
          ? 1
          : 0
      const bWaiting =
        b.status === "pending" &&
        getBookingPayment(b)?.status === "waiting_verification"
          ? 1
          : 0

      if (aWaiting !== bWaiting) return bWaiting - aWaiting

      const timeDiff = reportTime(b) - reportTime(a)
      if (timeDiff !== 0) return timeDiff

      return b.idBooking - a.idBooking
    })
  }, [bookings, search])

  const pagination = useAdminPage(filtered)

  function handleSearch(value: string) {
    setSearch(value)
    pagination.resetPage()
  }

  const activeCount = bookings.filter(
    item => item.status === "scheduled"
  ).length

  const pendingCount = bookings.filter(
    item => item.status === "pending"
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
  return {
    bookings,
    search,
    setSearch: handleSearch,
    page: pagination.page,
    setPage: pagination.setPage,
    totalPages: pagination.totalPages,
    pageItems: pagination.pageItems,
    selected,
    setSelected,
    reason,
    setReason,
    loading,
    fetching,
    error,
    setError,
    fetchError,
    verificationError,
    verifyingId,
    loadBookings,
    filtered,
    activeCount,
    pendingCount,
    todayCount,
    cancelledCount,
    closeModal,
    handleCancel,
    handleVerify,
  }
}
