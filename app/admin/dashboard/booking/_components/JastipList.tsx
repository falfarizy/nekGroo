"use client"

import { Package } from "lucide-react"

import { formatRupiah } from "@/app/admin/dashboard/booking/_components/format"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function JastipList({
  items
}: {
  items: BookingTerbaruItem["jastip"]
}) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#214B36]">
        <Package size={17} className="text-[#78917C]" />
        Jastip
      </h3>
      <div className="mt-3 space-y-2">
        {items.length > 0 ? (
          items.map(item => (
            <div
              key={item.idDetailJastip}
              className="flex items-center justify-between gap-4 rounded-xl border border-[#EEECE5] p-4"
            >
              <div>
                <p className="font-medium text-[#34483A]">
                  {item.namaBarang}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {item.kode} · {item.jumlah} pcs
                </p>
              </div>
              <p className="whitespace-nowrap text-sm font-medium text-[#286044]">
                {formatRupiah(item.subtotal)}
              </p>
            </div>
          ))
        ) : (
          <p className="rounded-xl bg-[#F7F5EC] p-4 text-sm text-gray-400">
            Tidak ada pesanan jastip pada booking ini.
          </p>
        )}
      </div>
    </section>
  )
}
