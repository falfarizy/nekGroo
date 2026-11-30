
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  LockKeyhole,
  Mail,
  PawPrint,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck
} from "lucide-react"

export default function AdminLoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)


async function handleLogin(e: React.FormEvent) {
  e.preventDefault()

  setLoading(true)
  setError("")

  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password
      })
    })

    const result = await response.json()

    if (!response.ok) {
      setError(result.message || "Login gagal")
      return
    }

    if (result.success) {
      window.location.replace("/admin/dashboard")
    }

  } catch (error) {
    setError("Tidak dapat terhubung ke server")
  } finally {
    setLoading(false)
  }
}

  return (
    <main className="min-h-screen bg-[#F7F7F0] flex items-center justify-center p-5 relative overflow-hidden">

      <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#DDE9D9] rounded-full blur-3xl opacity-70" />

      <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-[#E8EBDD] rounded-full blur-3xl opacity-80" />

      <div className="absolute top-20 left-16 text-[#B8CBB9] opacity-30 hidden md:block">
        <PawPrint size={90} />
      </div>

      <div className="absolute bottom-20 right-20 text-[#B8CBB9] opacity-30 hidden md:block">
        <PawPrint size={70} />
      </div>

      <div className="relative w-full max-w-[440px]">
        <div className="bg-white/95 backdrop-blur-xl rounded-[28px] shadow-[0_20px_70px_rgba(33,75,54,0.10)] border border-[#E9E8DD] p-8 sm:p-10">
          <div className="flex flex-col items-center">

            <div className="relative mb-5">
              <div className="w-[76px] h-[76px] rounded-[26px] bg-[#EAF1E6] flex items-center justify-center shadow-inner">
                <PawPrint
                  size={38}
                  strokeWidth={1.8}
                  className="text-[#286044]"
                />
              </div>

              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#286044] border-4 border-white flex items-center justify-center">
                <span className="w-2 h-2 bg-white rounded-full" />
              </div>
            </div>

            <h1 className="text-[34px] font-serif font-semibold tracking-wide text-[#214B36]">
              NekGroo
            </h1>

            <p className="text-sm text-[#8A998B] mt-1">
              Cat Grooming Management
            </p>
          </div>

          <div className="mt-9 mb-7">
            <h2 className="text-xl font-semibold text-[#263F30]">
              Selamat Datang!
            </h2>

            <p className="text-sm text-gray-400 mt-2 leading-relaxed">
              Silakan masuk menggunakan akun admin untuk mengelola NekGroo.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-[#344C3B]">
                Email Admin
              </label>

              <div className="flex items-center gap-3 border border-[#E5E8DF] rounded-xl px-4 mt-2 bg-[#FCFCF9] transition-all focus-within:border-[#789B7E] focus-within:ring-4 focus-within:ring-[#EAF1E6]">
                <Mail size={19} className="text-[#91A292] shrink-0" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@nekgroo.com"
                  className="w-full py-4 outline-none text-sm text-[#344C3B] bg-transparent placeholder:text-gray-300"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#344C3B]">
                Password
              </label>

              <div className="flex items-center gap-3 border border-[#E5E8DF] rounded-xl px-4 mt-2 bg-[#FCFCF9] transition-all focus-within:border-[#789B7E] focus-within:ring-4 focus-within:ring-[#EAF1E6]">
                <LockKeyhole size={19} className="text-[#91A292] shrink-0" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full py-4 outline-none text-sm text-[#344C3B] bg-transparent placeholder:text-gray-300"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-[#286044] transition-colors"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3">
                <span className="text-red-500 text-sm">!</span>
                <p className="text-sm text-red-600">
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group w-full flex items-center justify-center gap-3 bg-[#286044] hover:bg-[#1D4933] text-white rounded-xl py-4 font-medium text-sm shadow-lg shadow-[#286044]/15 hover:shadow-xl hover:shadow-[#286044]/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk ke Dashboard
                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 mt-7 text-[#91A292]">
            <ShieldCheck size={16} />
            <span className="text-xs">
              Secure Admin Authentication
            </span>
          </div>

        </div>

        <p className="text-center text-xs text-[#9AA699] mt-7">
          © 2026 NekGroo Cat Grooming.
          <span className="block mt-1">
            Made with care for every little paw.
          </span>
        </p>

      </div>
    </main>
  )
}
