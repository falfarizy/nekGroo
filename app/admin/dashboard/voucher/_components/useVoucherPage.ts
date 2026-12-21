import { useCallback, useEffect, useMemo, useState } from "react"
import { useAdminPage } from "@/app/admin/_components/useAdminPage"
import type { AdminVoucher } from "./voucherTypes"

export function useVoucherPage() {
  const [vouchers, setVouchers] = useState<AdminVoucher[]>([])
  const [search, setSearch] = useState("")
  const [fetching, setFetching] = useState(true)
  const [fetchError, setFetchError] = useState("")

  const loadVouchers = useCallback(async () => {
    setFetching(true)
    setFetchError("")
    try {
      const response = await fetch("/api/admin/vouchers", { cache: "no-store" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "Gagal mengambil data voucher")
      setVouchers(Array.isArray(data) ? data : [])
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Gagal mengambil data voucher")
    } finally {
      setFetching(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetch("/api/admin/vouchers", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || "Gagal mengambil data voucher")
        if (active) setVouchers(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (active) setFetchError(err instanceof Error ? err.message : "Gagal mengambil data voucher")
      })
      .finally(() => {
        if (active) setFetching(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return vouchers
    return vouchers.filter((v) => {
      const code = v.kodeVoucher.toLowerCase()
      const cat = `${v.kucing?.nama ?? ""} ${v.kucing?.ras ?? ""}`.toLowerCase()
      const owner = `${v.pemilikTerSering?.nama ?? ""} ${v.pemilikTerSering?.phone ?? ""}`.toLowerCase()
      const usedBy = v.penggunaan?.digunakanOleh?.nama?.toLowerCase() ?? ""
      return code.includes(q) || cat.includes(q) || owner.includes(q) || usedBy.includes(q)
    })
  }, [search, vouchers])

  const pagination = useAdminPage(filtered)

  function handleSearch(value: string) {
    setSearch(value)
    pagination.resetPage()
  }

  return {
    vouchers,
    filtered,
    pageItems: pagination.pageItems,
    page: pagination.page,
    totalPages: pagination.totalPages,
    setPage: pagination.setPage,
    search,
    setSearch: handleSearch,
    fetching,
    fetchError,
    loadVouchers,
    total: vouchers.length,
    used: vouchers.filter((v) => v.status === "used").length,
    unused: vouchers.filter((v) => v.status === "unused").length,
  }
}
