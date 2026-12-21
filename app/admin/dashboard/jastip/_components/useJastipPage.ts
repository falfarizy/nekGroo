import { useEffect, useMemo, useState, type FormEvent } from "react"
import { useAdminPage } from "@/app/admin/_components/useAdminPage"
import { initialForm } from "./jastipTypes"
import type { Product } from "./jastipTypes"

export function useJastipPage() {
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

  async function fetchProducts() {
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

  async function loadProducts() {
    setFetching(true)
    setFetchError("")
    await fetchProducts()
  }

  useEffect(() => {
    let active = true

    fetch("/api/admin/jastip")
      .then(async (response) => {
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Gagal mengambil data produk")
        }

        if (active) setProducts(Array.isArray(data) ? data : [])
      })
      .catch((err) => {
        if (active) {
          setFetchError(
            err instanceof Error ? err.message : "Gagal mengambil data produk"
          )
        }
      })
      .finally(() => {
        if (active) setFetching(false)
      })

    return () => {
      active = false
    }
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
      stok: String(product.stok),
      gambar: product.gambar || "",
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

  async function handleSubmit(e: FormEvent) {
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
                stok: Number(form.stok),
                gambar: form.gambar.trim() || null,
              }
            : {
                namaBarang: form.namaBarang.trim(),
                harga: Number(form.harga),
                stok: Number(form.stok),
                gambar: form.gambar.trim() || null,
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

  const pagination = useAdminPage(filteredProducts)

  function handleSearch(value: string) {
    setSearch(value)
    pagination.resetPage()
  }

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

  return {
    products,
    search,
    setSearch: handleSearch,
    page: pagination.page,
    setPage: pagination.setPage,
    totalPages: pagination.totalPages,
    pageItems: pagination.pageItems,
    form,
    setForm,
    editingId,
    modal,
    setModal,
    loading,
    fetching,
    error,
    setError,
    fetchError,
    deleteLoading,
    loadProducts,
    openCreate,
    openEdit,
    closeModal,
    handleSubmit,
    handleDelete,
    filteredProducts,
    totalStock,
    lowStock,
    emptyStock,
    availableProducts,
  }
}
