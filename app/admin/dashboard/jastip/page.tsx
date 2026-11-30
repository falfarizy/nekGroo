
"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Boxes,
  AlertTriangle,
  CircleAlert,
  CheckCircle2,
  RefreshCw,
  LoaderCircle,
  ArrowUpRight,
  PawPrint
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

type Product = {
  idBarangJastip: number
  namaBarang: string
  harga: number | string
  stok: number
}

const initialForm = {
  namaBarang: "",
  harga: "",
  stok: ""
}

function formatRupiah(value: number | string) {
  return Number(value || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  })
}

function StockBadge({ stok }: { stok: number }) {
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

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "normal"
}: {
  title: string
  value: number
  description: string
  icon: LucideIcon
  variant?: "normal" | "warning" | "danger"
}) {
  const iconStyles = {
    normal: "bg-[#F1F4EE] text-[#286044]",
    warning: "bg-amber-50 text-amber-600",
    danger: "bg-red-50 text-red-600"
  }

  return (
    <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6 hover:shadow-sm transition">
      <div className="flex justify-between items-start gap-4">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <h2 className="text-3xl font-semibold text-[#214B36] mt-3">
            {value}
          </h2>

          <p className="text-xs text-gray-400 mt-2">
            {description}
          </p>
        </div>

        <div className={`p-3 rounded-xl ${iconStyles[variant]}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}

export default function JastipPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState("")
  const [fetchError, setFetchError] = useState("")
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null)

  async function loadProducts() {
    setFetching(true)
    setFetchError("")

    try {
      const response = await fetch("/api/admin/jastip")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data produk")
      }

      setProducts(Array.isArray(data) ? data : [])
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Gagal mengambil data produk"
      )
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  function openCreate() {
    setEditingId(null)
    setForm(initialForm)
    setError("")
    setModal(true)
  }

  function openEdit(product: Product) {
    setEditingId(product.idBarangJastip)

    setForm({
      namaBarang: product.namaBarang || "",
      harga: String(product.harga),
      stok: String(product.stok)
    })

    setError("")
    setModal(true)
  }

  function closeModal() {
    if (loading) return

    setModal(false)
    setEditingId(null)
    setForm(initialForm)
    setError("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (Number(form.harga) < 0 || Number(form.stok) < 0) {
      setError("Harga dan stok tidak boleh bernilai negatif.")
      return
    }

    if (!Number.isInteger(Number(form.stok))) {
      setError("Stok harus berupa bilangan bulat.")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/admin/jastip", {
        method: editingId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(
          editingId
            ? {
                idBarangJastip: editingId,
                harga: Number(form.harga),
                stok: Number(form.stok)
              }
            : {
                namaBarang: form.namaBarang.trim(),
                harga: Number(form.harga),
                stok: Number(form.stok)
              }
        )
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan produk")
      }

      setModal(false)
      setForm(initialForm)
      setEditingId(null)
      await loadProducts()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: number) {
    const product = products.find(item => item.idBarangJastip === id)

    if (!confirm(`Yakin ingin menghapus ${product?.namaBarang || "produk"}?`)) {
      return
    }

    setDeleteLoading(id)

    try {
      const response = await fetch(`/api/admin/jastip?id=${id}`, {
        method: "DELETE"
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus produk")
      }

      await loadProducts()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setDeleteLoading(null)
    }
  }

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return products.filter(product =>
      (product.namaBarang || "").toLowerCase().includes(keyword)
    )
  }, [products, search])

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stok || 0),
    0
  )

  const lowStock = products.filter(
    product => product.stok > 0 && product.stok <= 5
  ).length

  const emptyStock = products.filter(
    product => product.stok === 0
  ).length

  const availableProducts = products.filter(
    product => product.stok > 5
  ).length

  return (
    <div className="space-y-8 pb-10">

      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#78917C] font-medium">
            NEKGROO / JASTIP
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Manajemen Jastip
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Kelola produk, harga, dan persediaan barang Jastip.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadProducts}
            disabled={fetching}
            className="flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition disabled:opacity-50"
          >
            <RefreshCw size={16} className={fetching ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openCreate}
            className="flex items-center justify-center gap-2 bg-[#286044] text-white px-5 py-3 rounded-xl hover:bg-[#214B36] transition shadow-sm"
          >
            <Plus size={18} />
            Tambah Produk
          </button>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-2xl bg-[#214B36] text-white p-6 sm:p-8">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-sm text-green-100/70">
              Inventaris produk
            </p>

            <h2 className="text-2xl sm:text-3xl font-serif mt-2">
              Persediaan terorganisir, pelayanan lebih baik.
            </h2>

            <p className="text-sm text-green-100/80 mt-3 max-w-lg leading-relaxed">
              Pastikan produk kebutuhan kucing selalu tersedia dan
              stok tercatat dengan baik untuk mendukung layanan grooming.
            </p>
          </div>

          <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-white/10 items-center justify-center">
            <Package size={40} className="text-[#D8E5D6]" />
          </div>
        </div>

        <div className="absolute -right-10 -bottom-20 opacity-10">
          <PawPrint size={200} />
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Jenis Produk"
          value={products.length}
          description="Produk terdaftar"
          icon={Package}
        />

        <StatCard
          title="Total Stok"
          value={totalStock}
          description="Jumlah seluruh barang"
          icon={Boxes}
        />

        <StatCard
          title="Stok Menipis"
          value={lowStock}
          description="Stok 1 hingga 5 barang"
          icon={AlertTriangle}
          variant="warning"
        />

        <StatCard
          title="Stok Habis"
          value={emptyStock}
          description="Produk tanpa persediaan"
          icon={CircleAlert}
          variant="danger"
        />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-green-50 text-green-700">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Produk dengan stok aman
              </p>

              <h3 className="text-xl font-semibold text-[#214B36] mt-1">
                {availableProducts} produk
              </h3>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E9E5D9] rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle size={21} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Perlu perhatian
              </p>

              <h3 className="text-xl font-semibold text-[#214B36] mt-1">
                {lowStock + emptyStock} produk
              </h3>
            </div>
          </div>
        </div>
      </section>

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
                      <div className="w-11 h-11 rounded-xl bg-[#F1F4EE] flex items-center justify-center shrink-0">
                        <Package size={20} className="text-[#286044]" />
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

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-7 w-full max-w-md animate-in fade-in zoom-in-95 duration-200">

            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#F1F4EE] text-[#286044] flex items-center justify-center mb-3">
                  {editingId ? (
                    <Pencil size={23} />
                  ) : (
                    <Package size={23} />
                  )}
                </div>

                <h2 className="text-xl font-serif text-[#214B36]">
                  {editingId ? "Edit Produk" : "Tambah Produk"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  {editingId
                    ? "Perbarui harga dan persediaan produk."
                    : "Masukkan informasi produk Jastip baru."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={loading}
                className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Nama Produk
                </label>

                <input
                  required
                  value={form.namaBarang}
                  disabled={!!editingId}
                  onChange={e => setForm({
                    ...form,
                    namaBarang: e.target.value
                  })}
                  className="w-full border border-[#E9E5D9] rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition disabled:bg-gray-100 disabled:text-gray-500"
                  placeholder="Contoh: Cat Food"
                />

                {editingId && (
                  <p className="text-xs text-gray-400 mt-2">
                    Nama produk tidak dapat diubah pada mode edit.
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Harga Produk
                </label>

                <div className="relative mt-2">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                    Rp
                  </span>

                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.harga}
                    onChange={e => setForm({
                      ...form,
                      harga: e.target.value
                    })}
                    className="w-full border border-[#E9E5D9] rounded-xl p-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Jumlah Stok
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.stok}
                  onChange={e => setForm({
                    ...form,
                    stok: e.target.value
                  })}
                  className="w-full border border-[#E9E5D9] rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
                  placeholder="Masukkan jumlah stok"
                />

                <p className="text-xs text-gray-400 mt-2">
                  Masukkan jumlah persediaan produk saat ini.
                </p>
              </div>

              {error && (
                <div className="flex gap-2 items-start bg-red-50 text-red-600 rounded-xl p-3 text-sm">
                  <CircleAlert size={18} className="shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={loading}
                  className="flex-1 border border-[#E9E5D9] rounded-xl p-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    form.harga === "" ||
                    form.stok === "" ||
                    (!editingId && !form.namaBarang.trim())
                  }
                  className="flex-1 bg-[#286044] text-white rounded-xl p-3 text-sm font-medium hover:bg-[#214B36] transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      Simpan Produk
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
