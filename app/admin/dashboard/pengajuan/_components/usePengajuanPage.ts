import { useEffect, useMemo, useState } from "react"
import { useAdminPage } from "@/app/admin/_components/useAdminPage"
import type { Filter, Pengajuan, ReviewAction } from "./pengajuanTypes"

export function usePengajuanPage() {
    const [items, setItems] = useState<Pengajuan[]>([])
    const [search, setSearch] = useState("")
    const [filter, setFilter] = useState<Filter>("pending")
    const [selected, setSelected] = useState<Pengajuan | null>(null)
    const [action, setAction] = useState<ReviewAction | null>(null)
    const [fetching, setFetching] = useState(true)
    const [processing, setProcessing] = useState(false)
    const [fetchError, setFetchError] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    async function loadItems() {
        setFetching(true)
        setFetchError("")

        try {
            const response = await fetch("/api/admin/pengajuan", {
                cache: "no-store"
            })
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Gagal mengambil data pengajuan")
            }

            setItems(Array.isArray(data) ? data : [])
        } catch (err) {
            setFetchError(
                err instanceof Error ? err.message : "Gagal mengambil data pengajuan"
            )
        } finally {
            setFetching(false)
        }
    }

    useEffect(() => {
        let active = true

        fetch("/api/admin/pengajuan", { cache: "no-store" })
            .then(async (response) => {
                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.message || "Gagal mengambil data pengajuan")
                }

                if (active) setItems(Array.isArray(data) ? data : [])
            })
            .catch((err) => {
                if (active) {
                    setFetchError(
                        err instanceof Error
                            ? err.message
                            : "Gagal mengambil data pengajuan"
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

    const counts = useMemo(
        () => ({
            pending: items.filter((item) => item.status === "pending").length,
            disetujui: items.filter((item) => item.status === "disetujui").length,
            ditolak: items.filter((item) => item.status === "ditolak").length
        }),
        [items]
    )

    const filtered = useMemo(() => {
        const keyword = search.trim().toLowerCase()
        return items.filter((item) => {
            if (filter !== "semua" && item.status !== filter) return false
            if (!keyword) return true

            return [
                String(item.idPengajuan),
                String(item.idBooking),
                item.customerName,
                item.phone,
                item.jenis,
                item.alasan,
                item.status,
            ]
                .join(" ")
                .toLowerCase()
                .includes(keyword)
        })
    }, [items, filter, search])

    const pagination = useAdminPage(filtered)

    function handleSearch(value: string) {
        setSearch(value)
        pagination.resetPage()
    }

    function handleFilter(value: Filter) {
        setFilter(value)
        pagination.resetPage()
    }

    function openReview(item: Pengajuan, nextAction: ReviewAction) {
        setSelected(item)
        setAction(nextAction)
        setError("")
        setSuccess("")
    }

    function closeModal() {
        if (processing) return

        setSelected(null)
        setAction(null)
        setError("")
    }

    async function handleReview() {
        if (!selected || !action) return

        setProcessing(true)
        setError("")

        try {
            const response = await fetch("/api/admin/pengajuan", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    idPengajuan: selected.idPengajuan,
                    status: action
                })
            })
            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || "Gagal memproses pengajuan")
            }

            setSelected(null)
            setAction(null)
            setSuccess(data.message || "Pengajuan berhasil diproses")
            await loadItems()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Terjadi kesalahan")
        } finally {
            setProcessing(false)
        }
    }
  return {
    items,
    search,
    setSearch: handleSearch,
    filter,
    setFilter: handleFilter,
    page: pagination.page,
    setPage: pagination.setPage,
    totalPages: pagination.totalPages,
    pageItems: pagination.pageItems,
    selected,
    action,
    fetching,
    processing,
    fetchError,
    error,
    setError,
    success,
    loadItems,
    openReview,
    closeModal,
    handleReview,
    counts,
    filtered,
  }
}
