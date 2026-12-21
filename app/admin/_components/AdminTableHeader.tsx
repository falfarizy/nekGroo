import type { ReactNode } from "react"

// Header tabel admin: judul di kiri, pencarian/aksi di kanan.
// Dipakai supaya posisi search identik di semua menu (seperti menu Booking).
export default function AdminTableHeader({
  title,
  description,
  meta,
  children,
}: {
  title: string
  description?: string
  meta?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#E9E5D9] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <h2 className="text-xl font-serif text-[#214B36]">{title}</h2>

        {description && (
          <p className="mt-1 text-sm text-gray-400">{description}</p>
        )}

        {meta && <div className="mt-3">{meta}</div>}
      </div>

      {children && (
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          {children}
        </div>
      )}
    </div>
  )
}
