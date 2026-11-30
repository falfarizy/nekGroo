
"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Store,
  CalendarDays,
  Plus,
  X,
  Clock,
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  Ban,
  RefreshCw,
  LoaderCircle,
  PawPrint,
  CircleAlert,
  Power
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

type Closure = {
  idPenutupan: number
  mulai: string
  selesai: string
  alasan: string
  aktif: boolean
}

const initialForm = {
  mulai: "",
  selesai: "",
  alasan: ""
}

function formatDate(date: string) {
  const parsed = new Date(date)

  if (isNaN(parsed.getTime())) {
    return "-"
  }

  return parsed.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short"
  })
}

function getClosureStatus(item: Closure, now: number) {
  const start = new Date(item.mulai).getTime()
  const end = new Date(item.selesai).getTime()

  if (!item.aktif) {
    return {
      label: "Dibatalkan",
      style: "bg-gray-100 text-gray-600 border-gray-200",
      type: "cancelled"
    }
  }

  if (start <= now && end > now) {
    return {
      label: "Sedang Tutup",
      style: "bg-red-50 text-red-600 border-red-100",
      type: "active"
    }
  }

  if (start > now) {
    return {
      label: "Terjadwal",
      style: "bg-blue-50 text-blue-700 border-blue-100",
      type: "upcoming"
    }
  }

  return {
    label: "Selesai",
    style: "bg-gray-100 text-gray-600 border-gray-200",
    type: "finished"
  }
}

function StatusBadge({
  item,
  now
}: {
  item: Closure
  now: number
}) {
  const status = getClosureStatus(item, now)

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${status.style}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status.label}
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

export default function TokoPage() {
  const [closures, setClosures] = useState<Closure[]>([])
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [toggleLoading, setToggleLoading] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [fetchError, setFetchError] = useState("")

  const [form, setForm] = useState(initialForm)

  const [now, setNow] = useState(Date.now())

  async function loadClosures() {
    setFetching(true)
    setFetchError("")

    try {
      const response = await fetch("/api/admin/toko")
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data penutupan")
      }

      setClosures(Array.isArray(data) ? data : [])
      setNow(Date.now())
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : "Gagal mengambil data penutupan"
      )
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => {
    loadClosures()
  }, [])

  const activeClosure = useMemo(() => {
    return closures.find(item =>
      item.aktif &&
      new Date(item.mulai).getTime() <= now &&
      new Date(item.selesai).getTime() > now
    )
  }, [closures, now])

  const upcoming = useMemo(() => {
    return closures.filter(item =>
      item.aktif &&
      new Date(item.mulai).getTime() > now
    )
  }, [closures, now])

  const finished = useMemo(() => {
    return closures.filter(item =>
      item.aktif &&
      new Date(item.selesai).getTime() <= now
    )
  }, [closures, now])

  const cancelled = closures.filter(item => !item.aktif)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!form.mulai || !form.selesai) {
      setError("Tanggal mulai dan selesai wajib diisi.")
      return
    }

    if (new Date(form.mulai).getTime() <= Date.now()) {
      setError("Tanggal mulai penutupan harus berada di masa mendatang.")
      return
    }

    if (new Date(form.selesai).getTime() <= new Date(form.mulai).getTime()) {
      setError("Tanggal selesai harus lebih besar dari tanggal mulai.")
      return
    }

    if (!form.alasan.trim()) {
      setError("Alasan penutupan wajib diisi.")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/admin/toko", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          alasan: form.alasan.trim()
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal membuat penutupan")
      }

      setModal(false)
      setForm(initialForm)
      await loadClosures()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  async function toggleClosure(item: Closure) {
    const confirmed = confirm(
      item.aktif
        ? "Batalkan periode penutupan ini?"
        : "Aktifkan kembali periode penutupan ini?"
    )

    if (!confirmed) return

    setToggleLoading(item.idPenutupan)

    try {
      const response = await fetch("/api/admin/toko", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          idPenutupan: item.idPenutupan,
          aktif: !item.aktif
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui penutupan")
      }

      await loadClosures()
    } catch (err) {
      alert(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setToggleLoading(null)
    }
  }

  function closeModal() {
    if (loading) return

    setModal(false)
    setForm(initialForm)
    setError("")
  }

  return (
    <div className="space-y-8 pb-10">

      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.2em] text-[#78917C] font-medium">
            NEKGROO / TOKO
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#214B36] mt-2">
            Pengaturan Toko
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Atur periode operasional dan penutupan toko.
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={loadClosures}
            disabled={fetching}
            className="flex items-center justify-center gap-2 border border-[#E9E5D9] bg-white px-4 py-3 rounded-xl text-sm text-[#286044] hover:bg-[#F7F5EC] transition disabled:opacity-50"
          >
            <RefreshCw size={16} className={fetching ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => {
              setError("")
              setForm(initialForm)
              setModal(true)
            }}
            className="flex items-center gap-2 bg-[#286044] text-white px-5 py-3 rounded-xl hover:bg-[#214B36] transition shadow-sm"
          >
            <Plus size={18} />
            Jadwalkan Tutup
          </button>
        </div>
      </header>

      <section className={`relative overflow-hidden rounded-2xl p-6 sm:p-8 text-white ${
        activeClosure ? "bg-[#8F4545]" : "bg-[#214B36]"
      }`}>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div>
            <p className="text-sm text-white/70">
              Status operasional NekGroo
            </p>

            <h2 className="text-2xl sm:text-3xl font-serif mt-2">
              {activeClosure
                ? "Toko sedang tidak beroperasi."
                : "Toko siap melayani pelanggan."}
            </h2>

            <p className="text-sm text-white/80 mt-3 max-w-lg leading-relaxed">
              {activeClosure
                ? `Penutupan berlangsung hingga ${formatDate(activeClosure.selesai)}.`
                : "Kelola periode penutupan toko untuk mengatur ketersediaan jadwal grooming pelanggan."}
            </p>
          </div>

          <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-white/10 items-center justify-center">
            {activeClosure ? (
              <Power size={40} className="text-white" />
            ) : (
              <Store size={40} className="text-[#D8E5D6]" />
            )}
          </div>
        </div>

        <div className="absolute -right-10 -bottom-20 opacity-10">
          <PawPrint size={200} />
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Status Toko"
          value={activeClosure ? 0 : 1}
          description={activeClosure ? "Sedang tidak beroperasi" : "Sedang beroperasi"}
          icon={Store}
          variant={activeClosure ? "danger" : "normal"}
        />

        <StatCard
          title="Penutupan Aktif"
          value={activeClosure ? 1 : 0}
          description="Penutupan berlangsung sekarang"
          icon={Power}
          variant={activeClosure ? "danger" : "normal"}
        />

        <StatCard
          title="Penutupan Terjadwal"
          value={upcoming.length}
          description="Periode penutupan mendatang"
          icon={CalendarClock}
          variant={upcoming.length > 0 ? "warning" : "normal"}
        />

        <StatCard
          title="Riwayat Selesai"
          value={finished.length}
          description="Periode penutupan berakhir"
          icon={CheckCircle2}
        />
      </section>

      {activeClosure && (
        <section className="bg-red-50 border border-red-100 rounded-2xl p-5 sm:p-6">
          <div className="flex gap-4">
            <div className="p-3 bg-white rounded-xl text-red-600 h-fit">
              <AlertTriangle size={22} />
            </div>

            <div className="flex-1">
              <h3 className="font-semibold text-red-700">
                Penutupan sedang berlangsung
              </h3>

              <p className="text-sm text-red-600/80 mt-2">
                {activeClosure.alasan}
              </p>

              <div className="grid sm:grid-cols-2 gap-4 mt-4 text-sm">
                <div>
                  <p className="text-red-500/70">Mulai</p>
                  <p className="font-medium text-red-700 mt-1">
                    {formatDate(activeClosure.mulai)}
                  </p>
                </div>

                <div>
                  <p className="text-red-500/70">Selesai</p>
                  <p className="font-medium text-red-700 mt-1">
                    {formatDate(activeClosure.selesai)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="bg-white border border-[#E9E5D9] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <CalendarClock size={22} />
            </div>

            <div>
              <h2 className="text-xl font-serif text-[#214B36]">
                Penutupan Mendatang
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                {upcoming.length} periode penutupan yang telah dijadwalkan.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {upcoming
              .sort(
                (a, b) =>
                  new Date(a.mulai).getTime() -
                  new Date(b.mulai).getTime()
              )
              .map(item => (
                <div
                  key={item.idPenutupan}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-[#E9E5D9] rounded-xl p-4 bg-[#FAFAF8]"
                >
                  <div>
                    <p className="font-medium text-[#214B36]">
                      {item.alasan}
                    </p>

                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        {formatDate(item.mulai)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock size={14} />
                        Sampai {formatDate(item.selesai)}
                      </span>
                    </div>
                  </div>

                  <StatusBadge item={item} now={now} />
                </div>
              ))}
          </div>
        </section>
      )}

      <section className="bg-white border border-[#E9E5D9] rounded-2xl overflow-hidden shadow-sm">

        <div className="p-5 sm:p-6 border-b border-[#E9E5D9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif text-[#214B36]">
              Riwayat Penutupan Toko
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Seluruh periode penutupan toko.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-[#F7F5EC] px-3 py-2 rounded-lg text-[#526D59]">
              {closures.length} data
            </span>

            <span className="bg-gray-50 px-3 py-2 rounded-lg text-gray-500">
              {cancelled.length} dibatalkan
            </span>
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
                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Periode Mulai
                </th>

                <th className="px-5 py-4 font-medium whitespace-nowrap">
                  Periode Selesai
                </th>

                <th className="px-5 py-4 font-medium">
                  Alasan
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
                      <p>Memuat riwayat penutupan...</p>
                    </div>
                  </td>
                </tr>
              ) : [...closures]
                .sort(
                  (a, b) =>
                    new Date(b.mulai).getTime() -
                    new Date(a.mulai).getTime()
                )
                .map(item => (
                  <tr
                    key={item.idPenutupan}
                    className="border-t border-[#F0EEE7] hover:bg-[#FAFAF8] transition-colors"
                  >
                    <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-[#78917C]" />
                        {formatDate(item.mulai)}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                      <div className="flex items-center gap-2">
                        <Clock size={15} className="text-[#78917C]" />
                        {formatDate(item.selesai)}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-600 min-w-[180px]">
                      {item.alasan}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge item={item} now={now} />
                    </td>

                    <td className="px-5 py-4">
                      {item.aktif &&
                      new Date(item.selesai).getTime() > now ? (
                        <button
                          onClick={() => toggleClosure(item)}
                          disabled={toggleLoading === item.idPenutupan}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition text-xs font-medium disabled:opacity-50"
                        >
                          {toggleLoading === item.idPenutupan ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Ban size={15} />
                          )}

                          Batalkan
                        </button>
                      ) : (
                        <span className="text-gray-300 text-xs">
                          -
                        </span>
                      )}
                    </td>
                  </tr>
                ))}

              {!fetching && closures.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-[#F7F5EC] flex items-center justify-center">
                        <Store size={25} className="text-[#78917C]" />
                      </div>

                      <p className="font-medium text-gray-600">
                        Belum ada penutupan toko
                      </p>

                      <p className="text-sm text-gray-400">
                        Jadwal penutupan toko akan muncul di sini.
                      </p>

                      <button
                        onClick={() => {
                          setError("")
                          setModal(true)
                        }}
                        className="mt-2 inline-flex items-center gap-2 text-sm text-[#286044] font-medium hover:underline"
                      >
                        <Plus size={16} />
                        Jadwalkan penutupan
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-4 border-t border-[#E9E5D9] bg-[#FAFAF8]">
          <p className="text-xs text-gray-400">
            Menampilkan {closures.length} riwayat penutupan toko
          </p>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-7 w-full max-w-lg animate-in fade-in zoom-in-95 duration-200">

            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#F1F4EE] text-[#286044] flex items-center justify-center mb-3">
                  <Store size={23} />
                </div>

                <h2 className="text-xl font-serif text-[#214B36]">
                  Jadwalkan Penutupan
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Tentukan periode toko tidak beroperasi.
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
                  Mulai Tutup
                </label>

                <div className="relative mt-2">
                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />

                  <input
                    type="datetime-local"
                    required
                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                      .toISOString()
                      .slice(0, 16)}
                    value={form.mulai}
                    onChange={e => setForm({
                      ...form,
                      mulai: e.target.value,
                      selesai: form.selesai && e.target.value > form.selesai
                        ? ""
                        : form.selesai
                    })}
                    className="w-full border border-[#E9E5D9] rounded-xl p-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Selesai Tutup
                </label>

                <div className="relative mt-2">
                  <Clock
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />

                  <input
                    type="datetime-local"
                    required
                    min={form.mulai || undefined}
                    value={form.selesai}
                    onChange={e => setForm({
                      ...form,
                      selesai: e.target.value
                    })}
                    className="w-full border border-[#E9E5D9] rounded-xl p-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Alasan Penutupan
                </label>

                <textarea
                  required
                  value={form.alasan}
                  onChange={e => setForm({
                    ...form,
                    alasan: e.target.value
                  })}
                  className="w-full border border-[#E9E5D9] rounded-xl p-3 mt-2 text-sm outline-none focus:ring-2 focus:ring-[#78917C]/30 focus:border-[#78917C] transition resize-none"
                  rows={4}
                  placeholder="Contoh: Libur operasional, perawatan fasilitas, atau keperluan lainnya..."
                />

                <p className="text-xs text-gray-400 mt-2">
                  Alasan penutupan akan menjadi catatan administrasi.
                </p>
              </div>

              {form.mulai && form.selesai && (
                <div className="bg-[#F7F5EC] rounded-xl p-4 space-y-2 text-sm">
                  <p className="font-medium text-[#214B36]">
                    Ringkasan Penutupan
                  </p>

                  <p className="text-gray-600">
                    <span className="text-gray-400">Mulai:</span>{" "}
                    {formatDate(form.mulai)}
                  </p>

                  <p className="text-gray-600">
                    <span className="text-gray-400">Selesai:</span>{" "}
                    {formatDate(form.selesai)}
                  </p>
                </div>
              )}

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
                    !form.mulai ||
                    !form.selesai ||
                    !form.alasan.trim() ||
                    new Date(form.selesai).getTime() <= new Date(form.mulai).getTime()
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
                      Simpan Penutupan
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
