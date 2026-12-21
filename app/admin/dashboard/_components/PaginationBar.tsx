"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

function getPageNumbers(currentPage: number, totalPages: number): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages: Array<number | "ellipsis"> = [1]

  if (currentPage > 3) {
    pages.push("ellipsis")
  }

  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  for (let page = start; page <= end; page++) {
    pages.push(page)
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis")
  }

  pages.push(totalPages)
  return pages
}

export default function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "data"
}: {
  currentPage: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  itemLabel?: string
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalItems === 0 || totalPages <= 1) return null

  const safePage = Math.min(Math.max(1, currentPage), totalPages)
  const startItem = (safePage - 1) * pageSize + 1
  const endItem = Math.min(safePage * pageSize, totalItems)
  const pageNumbers = getPageNumbers(safePage, totalPages)

  return (
    <nav
      aria-label={`Navigasi halaman ${itemLabel}`}
      className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-[#EEECE5] bg-[#FCFBF8]"
    >
      <p className="text-xs text-[#647166]">
        Menampilkan <span className="font-semibold text-[#214B36]">{startItem}–{endItem}</span> dari{" "}
        <span className="font-semibold text-[#214B36]">{totalItems}</span> {itemLabel}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage === 1}
          aria-label="Halaman sebelumnya"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E9E5D9] bg-white px-2.5 text-xs font-medium text-[#526D59] transition hover:border-[#286044] hover:text-[#286044] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={14} />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {pageNumbers.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1.5 text-xs text-[#929B92]"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === safePage ? "page" : undefined}
              className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2.5 text-xs font-medium transition ${
                item === safePage
                  ? "bg-[#286044] text-white"
                  : "border border-[#E9E5D9] bg-white text-[#526D59] hover:border-[#286044] hover:text-[#286044]"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          disabled={safePage === totalPages}
          aria-label="Halaman berikutnya"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E9E5D9] bg-white px-2.5 text-xs font-medium text-[#526D59] transition hover:border-[#286044] hover:text-[#286044] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </nav>
  )
}
