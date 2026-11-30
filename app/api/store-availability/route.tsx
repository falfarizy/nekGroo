
import { NextRequest, NextResponse } from "next/server"
import { checkStoreAvailability } from "@/app/lib/store-availability"

export async function GET(request: NextRequest) {
  const dateParam = request.nextUrl.searchParams.get("date")

  if (!dateParam) {
    return NextResponse.json(
      { message: "Tanggal wajib diisi" },
      { status: 400 }
    )
  }

  const date = new Date(dateParam)

  if (!Number.isFinite(date.getTime())) {
    return NextResponse.json(
      { message: "Format tanggal tidak valid" },
      { status: 400 }
    )
  }

  const result = await checkStoreAvailability(date)

  return NextResponse.json(result)
}
