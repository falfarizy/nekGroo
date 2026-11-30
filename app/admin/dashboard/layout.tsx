import { Suspense } from "react"
import { redirect } from "next/navigation"
import Sidebar from "@/app/admin/_components/Sidebar"
import { getSession } from "@/app/lib/auth"

async function AdminContent({
  children
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session) {
    redirect("/admin/login")
  }

  return (
    <div className="min-h-screen bg-[#F8F6EF] flex">
      <Sidebar />

      <main className="flex-1 min-w-0 p-6 md:p-10">
        {children}
      </main>
    </div>
  )
}

export default function AdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8F6EF]" />
    }>
      <AdminContent>
        {children}
      </AdminContent>
    </Suspense>
  )
}