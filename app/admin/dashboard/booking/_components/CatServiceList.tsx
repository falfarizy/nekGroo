"use client"

import { PawPrint } from "lucide-react"

import { GROOMING_LABEL } from "@/app/lib/catalog"
import { formatRupiah } from "@/app/admin/dashboard/booking/_components/format"
import type { BookingTerbaruItem } from "@/app/admin/dashboard/booking/_components/types"

export default function CatServiceList({
  details
}: {
  details: BookingTerbaruItem["detailBooking"]
}) {
  return (
    <section>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-[#214B36]">
        <PawPrint size={17} className="text-[#78917C]" />
        Kucing & Layanan
      </h3>
      <div className="mt-3 space-y-2">
        {details.length > 0 ? (
          details.map(detail => (
            <div
              key={detail.idDetailBooking}
              className="flex flex-col gap-2 rounded-xl border border-[#EEECE5] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-[#34483A]">
                  {detail.kucing?.nama ?? "Kucing tidak ditemukan"}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {[
                    detail.kucing?.ras,
                    detail.kucing
                      ? `${detail.kucing.kategori === "kitten" ? "Kitten" : "Adult"}`
                      : null,
                    detail.kucing?.jenisKelamin
                  ]
                    .filter(Boolean)
                    .join(" · ") || "-"}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-sm font-medium text-[#286044]">
                  {detail.grooming
                    ? GROOMING_LABEL[detail.grooming.jenis]
                    : "Layanan tidak ditemukan"}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  {formatRupiah(detail.hargaLayanan)}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="rounded-xl bg-[#F7F5EC] p-4 text-sm text-gray-400">
            Tidak ada data kucing pada booking ini.
          </p>
        )}
      </div>
    </section>
  )
}
