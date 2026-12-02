import { CircleAlert, LoaderCircle, Package, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { formatRupiah } from "./jastipTypes"
import StockBadge from "./JastipStockBadge"

export default function JastipTable({ search, setSearch, fetchError, fetching, filteredProducts, products, openEdit, handleDelete, deleteLoading, openCreate }: { search: string; setSearch: (value: string) => void; fetchError: string; fetching: boolean; filteredProducts: import("./jastipTypes").Product[]; products: import("./jastipTypes").Product[]; openEdit: (product: import("./jastipTypes").Product) => void; handleDelete: (id: number) => void; deleteLoading: number | null; openCreate: () => void }) {
  return (
      <section className="bg-white border border-[#E9E5D9] rounded-2xl overflow-hidden shadow-sm">

        <div className="p-5 sm:p-6 border-b border-[#E9E5D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif text-[#214B36]">
              Daftar Produk
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Informasi harga, stok, dan status ketersediaan.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari nama produk..."
              className="w-full border border-[#E9E5D9] bg-[#FAFAF8] rounded-xl pl-10 pr-4 py-3 outline-none text-sm focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
            />
          </div>
        </div>

        {fetchError && (
          <div className="p-5">
            <div className="flex items-center gap-3 bg-red-50 text-red-700 rounded-xl p-4 text-sm">
              <CircleAlert size={20} />
              {fetchError}
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F5EC] text-[#526D59]">
              <tr>
                <th className="px-5 py-4 font-medium">
                  Produk
                </th>

                <th className="px-5 py-4 font-medium">
                  Harga
                </th>

                <th className="px-5 py-4 font-medium">
                  Stok
                </th>

                <th className="px-5 py-4 font-medium">
                  Status
                </th>

                <th className="px-5 py-4 font-medium">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {fetching ? (
                <tr>
                  <td colSpan={5} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <LoaderCircle size={30} className="animate-spin text-[#78917C]" />
                      <p>Memuat data produk...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.map(product => (
                <tr
                  key={product.idBarangJastip}
                  className="border-t border-[#F0EEE7] hover:bg-[#FAFAF8] transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#F1F4EE] flex items-center justify-center shrink-0 overflow-hidden">
                        {product.gambar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={product.gambar} alt={product.namaBarang} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={20} className="text-[#286044]" />
                        )}
                      </div>

                      <div>
                        <p className="font-medium text-gray-700">
                          {product.namaBarang || "Produk tanpa nama"}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          ID Produk #{product.idBarangJastip}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="font-medium text-[#286044]">
                      {formatRupiah(product.harga)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${
                        product.stok === 0
                          ? "text-red-600"
                          : product.stok <= 5
                            ? "text-amber-600"
                            : "text-gray-700"
                      }`}>
                        {product.stok}
                      </span>

                      <span className="text-xs text-gray-400">
                        unit
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <StockBadge stok={product.stok} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(product)}
                        title="Edit produk"
                        className="p-2 rounded-lg text-[#286044] hover:bg-[#F1F4EE] transition"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(product.idBarangJastip)}
                        disabled={deleteLoading === product.idBarangJastip}
                        title="Hapus produk"
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition disabled:opacity-50"
                      >
                        {deleteLoading === product.idBarangJastip ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!fetching && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-[#F7F5EC] flex items-center justify-center">
                        <Package size={25} className="text-[#78917C]" />
                      </div>

                      <p className="font-medium text-gray-600">
                        Produk tidak ditemukan
                      </p>

                      <p className="text-sm text-gray-400">
                        {search
                          ? "Tidak ada produk yang cocok dengan pencarian."
                          : "Belum ada produk Jastip yang terdaftar."}
                      </p>

                      {!search && (
                        <button
                          onClick={openCreate}
                          className="mt-2 inline-flex items-center gap-2 text-sm text-[#286044] font-medium hover:underline"
                        >
                          <Plus size={16} />
                          Tambahkan produk pertama
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-4 border-t border-[#E9E5D9] bg-[#FAFAF8]">
          <p className="text-xs text-gray-400">
            Menampilkan {filteredProducts.length} dari {products.length} produk
          </p>
        </div>
      </section>
  )
}
