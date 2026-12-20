import { Footer } from "@/app/components/footer"
import { Navbar } from "@/app/components/navbar"
import VoucherNotifier from "@/app/(site)/_components/voucherNotifier"

// Halaman publik memakai navbar + footer. Route group "(site)" tidak
// muncul di URL, jadi path tetap "/", "/appointment", dan "/cancel".
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <VoucherNotifier />
    </>
  )
}
