import { AlertCircle, CheckCircle2, LoaderCircle, Package, RefreshCw, Search, XCircle } from "lucide-react";
import { formatRupiah, type JastipOrder } from "./types";

function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; style: string }> = {
    Paid: { label: "Lunas", style: "bg-green-50 text-green-700 border-green-100" },
    waiting_verification: { label: "Menunggu Verifikasi", style: "bg-amber-50 text-amber-700 border-amber-100" },
    rejected: { label: "Ditolak", style: "bg-red-50 text-red-700 border-red-100" },
    unpaid: { label: "Belum Bayar", style: "bg-gray-100 text-gray-600 border-gray-200" },
  };
  const current = map[status] || { label: status, style: "bg-gray-100 text-gray-600 border-gray-200" };
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${current.style}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {current.label}
    </span>
  );
}

export default function JastipOrdersTable({
  search,
  setSearch,
  fetchError,
  fetching,
  filtered,
  orders,
  loadOrders,
  verifyingId,
  onVerify,
  actionError,
}: {
  search: string;
  setSearch: (v: string) => void;
  fetchError: string;
  fetching: boolean;
  filtered: JastipOrder[];
  orders: JastipOrder[];
  loadOrders: () => void;
  verifyingId: number | null;
  onVerify: (idPembayaran: number, action: "approve" | "reject") => Promise<void>;
  actionError: string;
}) {
  return (
    <section className="bg-white border border-[#E9E5D9] rounded-2xl overflow-hidden shadow-sm">
      <div className="p-5 sm:p-6 border-b border-[#E9E5D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif text-[#214B36]">Daftar Pesanan Jastip</h2>
          <p className="text-sm text-gray-400 mt-1">Daftar pesanan jastip pelanggan.</p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-80">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, pelanggan, atau produk..."
              className="w-full border border-[#E9E5D9] bg-[#FAFAF8] text-black rounded-xl pl-10 pr-4 py-3 outline-none text-sm focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
            />
          </div>
          <button
            onClick={loadOrders}
            className="inline-flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {fetchError && (
        <div className="p-5">
          <div className="flex gap-3 items-center rounded-xl bg-red-50 text-red-700 p-4 text-sm">
            <AlertCircle size={20} />
            <p>{fetchError}</p>
          </div>
        </div>
      )}

      {actionError && (
        <div className="px-5 pb-5 sm:px-6">
          <div className="flex gap-3 items-center rounded-xl bg-red-50 text-red-700 p-4 text-sm">
            <AlertCircle size={20} />
            <p>{actionError}</p>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F7F5EC] text-[#526D59]">
            <tr>
              <th className="px-5 py-4 font-medium whitespace-nowrap">Kode</th>
              <th className="px-5 py-4 font-medium">Pelanggan</th>
              <th className="px-5 py-4 font-medium">Produk</th>
              <th className="px-5 py-4 font-medium">Total</th>
              <th className="px-5 py-4 font-medium">Pembayaran</th>
              <th className="px-5 py-4 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {fetching ? (
              <tr>
                <td colSpan={6} className="p-16 text-center">
                  <div className="flex flex-col items-center gap-3 text-gray-400">
                    <LoaderCircle size={30} className="animate-spin text-[#78917C]" />
                    <p>Memuat data pesanan jastip...</p>
                  </div>
                </td>
              </tr>
            ) : filtered.map((order) => {
              const pendingPayment = order.payments.find((p) => p.status === "waiting_verification");
              const latestPayment = order.payments[0];
              const isVerifying = pendingPayment ? verifyingId === pendingPayment.idPembayaran : false;

              return (
                <tr key={order.idJastip} className="border-t border-[#F0EEE7] hover:bg-[#FAFAF8] transition-colors align-top">
                  <td className="px-5 py-4">
                    <span className="font-semibold text-[#286044]">
                      JT-{String(order.idJastip).padStart(4, "0")}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-700">{order.pelanggan?.nama || "Pelanggan tidak tersedia"}</div>
                    <div className="text-xs text-gray-400 mt-1">{order.pelanggan?.phone || "-"}</div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-col gap-1.5">
                      {order.items.map((item) => (
                        <span key={item.idDetailJastip} className="inline-flex items-center gap-1.5 text-gray-600">
                          <Package size={14} className="text-[#78917C] shrink-0" />
                          <span>{item.namaBarang} <span className="text-gray-400">x{item.jumlah}</span></span>
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-gray-700 font-medium">
                    {formatRupiah(order.totalHarga)}
                  </td>

                  <td className="px-5 py-4">
                    {latestPayment ? (
                      <div className="flex flex-col gap-1.5">
                        <PaymentStatusBadge status={latestPayment.status} />
                        <span className="text-xs text-gray-400">{latestPayment.metodePembayaran}</span>
                      </div>
                    ) : (
                      <span className="text-gray-300 text-xs">Tidak ada pembayaran</span>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    {pendingPayment ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => void onVerify(pendingPayment.idPembayaran, "approve")}
                          disabled={isVerifying}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-green-700 bg-green-50 hover:bg-green-100 transition text-xs font-medium disabled:opacity-50"
                        >
                          <CheckCircle2 size={15} />
                          Verifikasi
                        </button>
                        <button
                          onClick={() => void onVerify(pendingPayment.idPembayaran, "reject")}
                          disabled={isVerifying}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition text-xs font-medium disabled:opacity-50"
                        >
                          <XCircle size={15} />
                          Tolak
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-300 text-xs">
                        {latestPayment?.status === "Paid" ? "Sudah diverifikasi" : "Tidak tersedia"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}

            {!fetching && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="p-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-[#F7F5EC] flex items-center justify-center">
                      <Package size={25} className="text-[#78917C]" />
                    </div>
                    <p className="font-medium text-gray-600">Pesanan tidak ditemukan</p>
                    <p className="text-sm text-gray-400">Tidak ada data yang cocok dengan pencarian.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-4 border-t border-[#E9E5D9] bg-[#FAFAF8]">
        <p className="text-xs text-gray-400">Menampilkan {filtered.length} dari {orders.length} pesanan</p>
      </div>
    </section>
  );
}