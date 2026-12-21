"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

function getPageNumbers(page: number, totalPages: number): Array<number | "…"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (page <= 4) {
    return [1, 2, 3, 4, 5, "…", totalPages]
  }

  if (page >= totalPages - 3) {
    return [1, "…", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }

  return [1, "…", page - 1, page, page + 1, "…", totalPages]
}

export const ADMIN_PAGE_SIZE = 10

export default function AdminPagination({
  page,
  totalPages,
  totalRows,
  label,
  onPageChange,
  pageSize = ADMIN_PAGE_SIZE,
}: {
  page: number
  totalPages: number
  totalRows: number
  label: string
  onPageChange: (page: number) => void
  pageSize?: number
}) {
  const start = totalRows === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalRows)

  return (
    <div className="flex flex-col gap-3 border-t border-[#E9E5D9] bg-[#FAFAF8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-gray-400">
        Menampilkan {start}–{end} dari {totalRows} {label}
        {totalPages > 1 ? ` · halaman ${page} dari ${totalPages}` : ""}
      </p>

      <nav className="flex flex-wrap items-center gap-1" aria-label="Navigasi halaman">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E5D9] bg-white text-[#526D59] transition hover:bg-[#F7F5EC] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
        </button>

        {getPageNumbers(page, totalPages).map((item, index) =>
          item === "…" ? (
            <span key={`ellipsis-${index}`} className="px-2 text-xs text-gray-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              className={`h-9 min-w-9 rounded-lg px-3 text-xs font-medium transition ${
                item === page
                  ? "bg-[#214B36] text-white"
                  : "border border-[#E9E5D9] bg-white text-[#526D59] hover:bg-[#F7F5EC]"
              }`}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Halaman berikutnya"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E5D9] bg-white text-[#526D59] transition hover:bg-[#F7F5EC] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={16} />
        </button>
      </nav>
    </div>
  )
}
