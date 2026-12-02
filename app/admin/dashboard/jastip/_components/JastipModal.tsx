import { CheckCircle2, CircleAlert, LoaderCircle, Package, Pencil, X } from "lucide-react"

export default function JastipModal({ form, setForm, editingId, loading, error, closeModal, handleSubmit }: { form: { namaBarang: string; harga: string; stok: string; gambar: string }; setForm: (form: { namaBarang: string; harga: string; stok: string; gambar: string }) => void; editingId: number | null; loading: boolean; error: string; closeModal: () => void; handleSubmit: (event: import("react").FormEvent) => void }) {
  return (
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
                  className="w-full border border-[#E9E5D9] text-black rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition disabled:bg-gray-100 disabled:text-gray-500"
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
                    className="w-full border border-[#E9E5D9] text-black rounded-xl p-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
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
                  className="w-full border border-[#E9E5D9] text-black rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
                  placeholder="Masukkan jumlah stok"
                />

                <p className="text-xs text-gray-400 mt-2">
                  Masukkan jumlah persediaan produk saat ini.
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Gambar Produk (path)
                </label>

                <input
                  value={form.gambar}
                  onChange={e => setForm({
                    ...form,
                    gambar: e.target.value
                  })}
                  className="w-full border border-[#E9E5D9] text-black rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
                  placeholder="/images/jastip/nama-produk.jpeg"
                />

                <p className="text-xs text-gray-400 mt-2">
                  Path gambar di folder public, mis. <code>/images/jastip/whiskas-400g.jpeg</code>.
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
  )
}
