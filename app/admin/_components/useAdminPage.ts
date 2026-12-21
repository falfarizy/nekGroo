"use client"

import { useMemo, useState } from "react"

import { ADMIN_PAGE_SIZE } from "./AdminPagination"

// Dipakai semua halaman admin: satu halaman menampilkan maksimal 10 baris.
export function useAdminPage<T>(items: T[]) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(items.length / ADMIN_PAGE_SIZE))
  // Clamp saat jumlah data menyusut (misal saat search) tanpa setState di effect.
  const safePage = Math.min(page, totalPages)

  const pageItems = useMemo(
    () =>
      items.slice(
        (safePage - 1) * ADMIN_PAGE_SIZE,
        safePage * ADMIN_PAGE_SIZE,
      ),
    [items, safePage],
  )

  function resetPage() {
    setPage(1)
  }

  return { page: safePage, setPage, totalPages, pageItems, resetPage }
}
