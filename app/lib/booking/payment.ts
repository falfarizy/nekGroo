import { and, eq, sql } from "drizzle-orm"

import { booking, pembayaran } from "@/app/db/schema"
import { getTxDb } from "@/app/db/transaction"

export class PaymentError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = "PaymentError"
  }
}

export interface MarkPaidResult {
  idPembayaran: number
  idBooking: number
  alreadyPaid: boolean
}

// Memakai advisory lock yang sama dengan cleanup agar pembayaran yang masuk
// tepat sebelum batas waktu tidak dibatalkan oleh cron.
export async function markPaymentPaid(
  idPembayaran: number,
): Promise<MarkPaidResult> {
  const database = getTxDb()

  return database.transaction(async (tx) => {
    const [initial] = await tx
      .select({ idBooking: pembayaran.idBooking })
      .from(pembayaran)
      .where(eq(pembayaran.idPembayaran, idPembayaran))

    if (!initial) {
      throw new PaymentError(404, "Data pembayaran tidak ditemukan")
    }

    await tx.execute(
      sql`select pg_advisory_xact_lock(${initial.idBooking})`,
    )

    const [payment] = await tx
      .select({
        idBooking: pembayaran.idBooking,
        status: pembayaran.status,
        batasPembayaran: pembayaran.batasPembayaran,
      })
      .from(pembayaran)
      .where(eq(pembayaran.idPembayaran, idPembayaran))

    if (!payment) {
      throw new PaymentError(404, "Data pembayaran tidak ditemukan")
    }

    if (payment.status === "Paid") {
      return {
        idPembayaran,
        idBooking: payment.idBooking,
        alreadyPaid: true,
      }
    }

    if (
      payment.batasPembayaran &&
      payment.batasPembayaran.getTime() < Date.now()
    ) {
      throw new PaymentError(409, "Batas pembayaran sudah terlewat")
    }

    const [activeBooking] = await tx
      .select({ idBooking: booking.idBooking })
      .from(booking)
      .where(
        and(
          eq(booking.idBooking, payment.idBooking),
          eq(booking.status, "scheduled"),
        ),
      )

    if (!activeBooking) {
      throw new PaymentError(409, "Booking tidak dalam status aktif")
    }

    const [updated] = await tx
      .update(pembayaran)
      .set({ status: "Paid", waktuPembayaran: new Date() })
      .where(
        and(
          eq(pembayaran.idPembayaran, idPembayaran),
          eq(pembayaran.status, "unpaid"),
        ),
      )
      .returning({ idBooking: pembayaran.idBooking })

    if (!updated) {
      throw new PaymentError(409, "Pembayaran sudah diproses")
    }

    return {
      idPembayaran,
      idBooking: updated.idBooking,
      alreadyPaid: false,
    }
  })
}
