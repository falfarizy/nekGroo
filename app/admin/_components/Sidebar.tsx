
"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import {
  LayoutDashboard,
  CalendarDays,
  Package,
  Store,
  ClipboardList,
  Inbox,
  LogOut,
  PawPrint,
  X,
  AlertTriangle,
  ChevronRight,
  LoaderCircle,
  ShoppingBag,
  TicketPercent
} from "lucide-react"

const menus = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard
  },
  {
    name: "Jadwal Grooming",
    path: "/admin/dashboard/jadwal",
    icon: CalendarDays
  },
  {
    name: "Booking",
    path: "/admin/dashboard/booking",
    icon: ClipboardList
  },
  {
    name: "Pengajuan",
    path: "/admin/dashboard/pengajuan",
    icon: Inbox
  },
  {
    name: "Stok Jastip",
    path: "/admin/dashboard/jastip",
    icon: Package
  },
  {
    name: "Pesanan Jastip",
    path: "/admin/dashboard/jastip/pesanan",
    icon: ShoppingBag
  },
  {
    name: "Voucher",
    path: "/admin/dashboard/voucher",
    icon: TicketPercent
  },
  {
    name: "Pengaturan Toko",
    path: "/admin/dashboard/toko",
    icon: Store
  }
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [loading, setLoading] = useState(false)

  function isActive(path: string) {
    if (path === "/admin/dashboard") {
      return pathname === path
    }

    // /admin/dashboard/jastip should not stay active on /admin/dashboard/jastip/pesanan
    if (path === "/admin/dashboard/jastip") {
      return pathname === path
    }

    return pathname === path || pathname.startsWith(`${path}/`)
  }

  async function handleLogout() {
    setLoading(true)

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST"
      })

      if (!response.ok) {
        throw new Error("Logout gagal")
      }

      setShowLogoutModal(false)
      router.replace("/admin/login")
      router.refresh()
    } catch (error) {
      console.error("Logout error:", error)
      alert("Terjadi kesalahan saat logout. Silakan coba kembali.")
      setLoading(false)
    }
  }

  return (
    <>
      <aside className="w-64 min-h-screen bg-[#214B36] text-white flex flex-col shrink-0 shadow-xl">
        <div className="px-6 pt-7 pb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#F0F0DE] text-[#214B36] flex items-center justify-center shadow-md">
              <PawPrint size={25} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="font-serif text-2xl font-bold tracking-wide">
                NekGroo
              </h1>
              <p className="text-[11px] text-white/55 tracking-[2px] uppercase">
                Admin Panel
              </p>
            </div>
          </div>
        </div>

        <div className="mx-5 mb-8 p-3 rounded-2xl bg-white/[0.07] border border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#78917C] flex items-center justify-center">
              <PawPrint size={19} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">
                Administrator
              </p>
              <p className="text-xs text-white/50">
                Pengelola NekGroo
              </p>
            </div>

            <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400" />
          </div>
        </div>

        <div className="px-5 flex-1">
          <p className="text-[10px] font-semibold tracking-[2px] text-white/40 px-3 mb-4">
            MENU UTAMA
          </p>

          <nav className="space-y-2">
            {menus.map(menu => {
              const Icon = menu.icon
              const active = isActive(menu.path)

              return (
                <Link
                  key={menu.path}
                  href={menu.path}
                  className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm transition-all duration-200 ${
                    active
                      ? "bg-[#F0F0DE] text-[#214B36] shadow-md font-semibold"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-[#78917C]" />
                  )}

                  <Icon
                    size={19}
                    strokeWidth={active ? 2.3 : 1.8}
                    className={`shrink-0 transition-transform duration-200 ${
                      active
                        ? ""
                        : "group-hover:scale-110"
                    }`}
                  />

                  <span className="flex-1">
                    {menu.name}
                  </span>

                  {active && (
                    <ChevronRight size={16} />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="px-5 pb-6">
          <div className="border-t border-white/15 pt-5">
            <p className="text-[10px] font-semibold tracking-[2px] text-white/40 px-3 mb-3">
              AKUN
            </p>

            <button
              onClick={() => setShowLogoutModal(true)}
              className="group flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-sm text-white/75 hover:bg-red-500/15 hover:text-red-200 transition-all duration-200"
            >
              <LogOut
                size={19}
                className="group-hover:-translate-x-0.5 transition-transform"
              />

              <span>Keluar</span>
            </button>
          </div>

          <p className="text-center text-[10px] text-white/30 mt-5">
            © 2026 NekGroo Admin
          </p>
        </div>
      </aside>

      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => {
            if (!loading) setShowLogoutModal(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="relative w-full max-w-md bg-[#FDFCF7] rounded-3xl shadow-2xl p-7 animate-in fade-in zoom-in-95 duration-200"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowLogoutModal(false)}
              disabled={loading}
              className="absolute top-5 right-5 p-2 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition disabled:opacity-40"
              aria-label="Tutup popup"
            >
              <X size={19} />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-5">
              <AlertTriangle size={30} strokeWidth={1.8} />
            </div>

            <h2
              id="logout-title"
              className="text-xl font-bold text-[#214B36]"
            >
              Keluar dari Akun?
            </h2>

            <p className="text-sm text-gray-500 leading-relaxed mt-2">
              Apakah kamu yakin ingin keluar dari halaman Admin NekGroo?
              Kamu perlu login kembali untuk mengakses dashboard.
            </p>

            <div className="flex gap-3 mt-8">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                disabled={loading}
                className="flex-1 px-4 py-3 rounded-xl border border-[#E9E5D9] text-[#214B36] text-sm font-semibold hover:bg-[#F5F3EA] transition disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="flex-1 px-4 py-3 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Keluar...
                  </>
                ) : (
                  <>
                    <LogOut size={17} />
                    Ya, Keluar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
