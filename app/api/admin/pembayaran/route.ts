import { NextRequest, NextResponse } from "next/server"

import { getSession } from "@/app/lib/auth"
import { markPaymentPaid, PaymentError } from "@/app/lib/booking/payment"

export async function PATCH(request: NextRequest) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const idPembayaran = Number(body.idPembayaran)

    if (!Number.isInteger(idPembayaran) || idPembayaran <= 0) {
      return NextResponse.json(
        { message: "ID pembayaran tidak valid" },
        { status: 400 },
      )
    }

    const result = await markPaymentPaid(idPembayaran)

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof PaymentError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.status },
      )
    }

    console.error("PATCH pembayaran error:", error)

    return NextResponse.json(
      { message: "Gagal memperbarui pembayaran" },
      { status: 500 },
    )
  }
}
