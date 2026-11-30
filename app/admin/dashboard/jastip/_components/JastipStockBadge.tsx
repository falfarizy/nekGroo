export default function JastipStockBadge({ stok }: { stok: number }) {
  if (stok === 0) {
    return (
      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-red-100 bg-red-50 text-red-600 text-xs font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        Habis
      </span>
    )
  }

  if (stok <= 5) {
    return (
      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-100 bg-amber-50 text-amber-700 text-xs font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Menipis
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-green-100 bg-green-50 text-green-700 text-xs font-medium">
      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
      Tersedia
    </span>
  )
}
