import { useEffect, useMemo, useState, type FormEvent } from "react"
import { useAdminPage } from "@/app/admin/_components/useAdminPage"
import { getJakartaToday, parseJakartaDay } from "@/app/lib/jakarta-date"
import { formatPeriod } from "./tokoTypes"
import { initialForm, type TokoForm } from "./tokoTypes"
import type { Closure } from "./tokoTypes"

export function useTokoPage() {
  const [closures, setClosures] = useState<Closure[]>([])
  const [search, setSearch] = useState("")
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [toggleLoading, setToggleLoading] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [fetchError, setFetchError] = useState("")

  const [form, setForm] = useState<TokoForm>(initialForm)

  const [now, setNow] = useState(() => Date.now())

  async function fetchClosures() {
    try {
      const response = await fetch("/api/admin/toko")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data penutupan")
      }

      setClosures(Array.isArray(data) ? data : [])
      setNow(Date.now())
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Gagal mengambil data penutupan"
      )
    } finally {
      setFetching(false)
    }
  }

  async function loadClosures() {
    setFetching(true)
    setFetchError("")
    await fetchClosures()
  }

  useEffect(() => {
    let active = true

    fetch("/api/admin/toko")
      .then(async (response) => {
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Gagal mengambil data penutupan")
        }

        if (active) {
          setClosures(Array.isArray(data) ? data : [])
          setNow(Date.now())
        }
      })
      .catch((err) => {
        if (active) {
          setFetchError(
            err instanceof Error ? err.message : "Gagal mengambil data penutupan"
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

  const activeClosure = useMemo(() => {
    return closures.find(item =>
      item.aktif &&
      new Date(item.mulai).getTime() <= now &&
      new Date(item.selesai).getTime() > now
    )
  }, [closures, now])

  const upcoming = useMemo(() => {
    return closures.filter(item =>
      item.aktif &&
      new Date(item.mulai).getTime() > now
    )
  }, [closures, now])

  const finished = useMemo(() => {
    return closures.filter(item =>
      item.aktif &&
      new Date(item.selesai).getTime() <= now
    )
  }, [closures, now])

  const cancelled = closures.filter(item => !item.aktif)

  const sortedHistory = useMemo(
    () =>
      [...closures].sort(
        (a, b) => new Date(b.mulai).getTime() - new Date(a.mulai).getTime()
      ),
    [closures]
  )

  const filteredHistory = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return sortedHistory
    return sortedHistory.filter(item =>
      [item.alasan, formatPeriod(item.mulai, item.selesai)]
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    )
  }, [search, sortedHistory])

  const pagination = useAdminPage(filteredHistory)

  function handleSearch(value: string) {
    setSearch(value)
    pagination.resetPage()
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const tanggal = parseJakartaDay(form.tanggal)

    if (!tanggal) {
      setError("Tanggal penutupan wajib diisi dengan benar.")
      return
    }

    if (tanggal < getJakartaToday()) {
      setError("Tanggal penutupan tidak boleh di masa lalu.")
      return
    }

    if (!form.alasan.trim()) {
      setError("Alasan penutupan wajib diisi.")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/admin/toko", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          tanggal,
          alasan: form.alasan.trim()
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal membuat penutupan")
      }

      setModal(false)
      setForm(initialForm)
      await loadClosures()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  async function toggleClosure(item: Closure) {
    const confirmed = confirm(
      item.aktif
        ? "Batalkan periode penutupan ini?"
        : "Aktifkan kembali periode penutupan ini?"
    )

    if (!confirmed) return

    setToggleLoading(item.idPenutupan)

    try {
      const response = await fetch("/api/admin/toko", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          idPenutupan: item.idPenutupan,
          aktif: !item.aktif
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui penutupan")
      }

      await loadClosures()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setToggleLoading(null)
    }
  }

  function closeModal() {
    if (loading) return

    setModal(false)
    setForm(initialForm)
    setError("")
  }
  return {
    closures,
    search,
    setSearch: handleSearch,
    pageItems: pagination.pageItems,
    totalRows: filteredHistory.length,
    page: pagination.page,
    totalPages: pagination.totalPages,
    setPage: pagination.setPage,
    modal,
    setModal,
    loading,
    fetching,
    toggleLoading,
    error,
    setError,
    fetchError,
    form,
    setForm,
    now,
    loadClosures,
    activeClosure,
    upcoming,
    finished,
    cancelled,
    handleSubmit,
    toggleClosure,
    closeModal,
  }
}
