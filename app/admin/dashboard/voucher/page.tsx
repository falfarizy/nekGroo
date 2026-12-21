"use client"

import { useState } from "react"
import { RefreshCw, TicketPercent } from "lucide-react"
import VoucherDetailModal from "./_components/VoucherDetailModal"
import VoucherTable from "./_components/VoucherTable"
import { useVoucherPage } from "./_components/useVoucherPage"
import type { AdminVoucher } from "./_components/voucherTypes"

function StatCard({ title, value, description }: { title: string; value: number; description: string }) {
  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 hover:shadow-sm transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">{value}</h2>
          <p className="text-xs text-gray-400 mt-2">{description}</p>
        </div>
        <div className="p-3 rounded-xl bg-[#F1F4EE] text-[#286044]">
          <TicketPercent size={22} />
        </div>
      </div>
    </div>
  )
}

export default function VoucherPage() {
  const page = useVoucherPage()
  const [selected, setSelected] = useState<AdminVoucher | null>(null)

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#78917C] font-medium">NEKGROO / VOUCHER</p>
          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">Voucher Loyalitas</h1>
          <p className="text-sm text-gray-500 mt-2">
            Voucher dibuat otomatis saat kucing mencapai 10x grooming.
          </p>
        </div>

        <button
          onClick={() => void page.loadVouchers()}
          disabled={page.fetching}
          className="inline-flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition disabled:opacity-50"
        >
          <RefreshCw size={16} className={page.fetching ? "animate-spin" : ""} />
          Refresh Data
        </button>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Voucher" value={page.total} description="Semua voucher" />
        <StatCard title="Belum Digunakan" value={page.unused} description="Masih bisa dipakai" />
        <StatCard title="Sudah Digunakan" value={page.used} description="Sudah dipakai pelanggan" />
      </section>

      <VoucherTable
        search={page.search}
        setSearch={page.setSearch}
        fetchError={page.fetchError}
        fetching={page.fetching}
        filtered={page.filtered}
        pageItems={page.pageItems}
        page={page.page}
        totalPages={page.totalPages}
        setPage={page.setPage}
        loadVouchers={() => void page.loadVouchers()}
        onSelect={setSelected}
      />

      {selected && <VoucherDetailModal voucher={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
