import { NextRequest, NextResponse } from "next/server"

import { expireUnpaidBookings } from "@/app/lib/booking/expire"

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET

  // Di production cron wajib memakai CRON_SECRET. Di lokal boleh tanpa secret.
  if (!secret) return process.env.NODE_ENV !== "production"

  return request.headers.get("authorization") === `Bearer ${secret}`
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    const result = await expireUnpaidBookings()

    return NextResponse.json({
      message: "Pemeriksaan pembayaran selesai",
      ...result,
    })
  } catch (error) {
    console.error("CRON expire-bookings error:", error)

    return NextResponse.json(
      { message: "Gagal memproses booking kedaluwarsa" },
      { status: 500 },
    )
  }
}

// Allows manual trigger from dashboards/scripts that prefer POST.
export async function POST(request: NextRequest) {
  return GET(request)
}
