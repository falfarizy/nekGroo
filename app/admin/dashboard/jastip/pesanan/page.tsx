"use client";

import { Package, RefreshCw, ShoppingBag, Wallet } from "lucide-react";
import JastipOrdersTable from "./_components/JastipOrdersTable";
import { formatRupiah } from "./_components/types";
import { useJastipOrdersPage } from "./_components/useJastipOrdersPage";

function StatCard({ icon: Icon, title, value, description }: { icon: typeof Package; title: string; value: string; description: string }) {
  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 hover:shadow-sm transition-shadow">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">{value}</h2>
          <p className="text-xs text-gray-400 mt-2">{description}</p>
        </div>
        <div className="p-3 rounded-xl bg-[#F1F4EE] text-[#286044]">
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

export default function JastipOrdersPage() {
  const page = useJastipOrdersPage();

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#78917C] font-medium">NEKGROO / JASTIP</p>
          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">Pesanan Jastip</h1>
          <p className="text-sm text-gray-500 mt-2">Lihat dan verifikasi pesanan jastip pelanggan.</p>
        </div>

        <button
          onClick={() => void page.loadOrders()}
          disabled={page.fetching}
          className="inline-flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition disabled:opacity-50"
        >
          <RefreshCw size={16} className={page.fetching ? "animate-spin" : ""} />
          Refresh Data
        </button>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={ShoppingBag} title="Total Pesanan" value={String(page.totalOrders)} description="Semua pesanan jastip" />
        <StatCard icon={Package} title="Total Item" value={String(page.totalItems)} description="Jumlah barang dipesan" />
        <StatCard icon={Wallet} title="Total Nilai" value={formatRupiah(page.totalRevenue)} description="Nilai pesanan jastip" />
      </section>

      <JastipOrdersTable
        search={page.search}
        setSearch={page.setSearch}
        fetchError={page.fetchError}
        fetching={page.fetching}
        filtered={page.filtered}
        pageItems={page.pageItems}
        page={page.page}
        totalPages={page.totalPages}
        setPage={page.setPage}
        loadOrders={page.loadOrders}
        verifyingId={page.verifyingId}
        onVerify={page.handleVerify}
        actionError={page.actionError}
      />
    </div>
  );
}