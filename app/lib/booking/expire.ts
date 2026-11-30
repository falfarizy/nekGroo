import { and, eq, isNotNull, lte, sql } from "drizzle-orm"

import {
  barangJastip,
  booking,
  detailJastip,
  detailVoucher,
  jastip,
  pembayaran,
  pengajuanBooking,
  voucher,
} from "@/app/db/schema"
import { getTxDb } from "@/app/db/transaction"

export interface ExpireResult {
  expired: number
}

// Dipanggil oleh cron. Booking lewat batas pembayaran tidak dihapus fisik,
// tetapi berubah menjadi "expired" supaya slot terbebas dan riwayat tetap ada.
export async function expireUnpaidBookings(): Promise<ExpireResult> {
  const database = getTxDb()

  return database.transaction(async (tx) => {
    const candidates = await tx
      .select({
        idPembayaran: pembayaran.idPembayaran,
        idBooking: booking.idBooking,
      })
      .from(pembayaran)
      .innerJoin(booking, eq(pembayaran.idBooking, booking.idBooking))
      .where(
        and(
          eq(pembayaran.status, "unpaid"),
          isNotNull(pembayaran.batasPembayaran),
          lte(pembayaran.batasPembayaran, new Date()),
          eq(booking.status, "scheduled"),
        ),
      )

    let expired = 0

    for (const candidate of candidates) {
      // Sama dengan lock yang dipakai endpoint konfirmasi pembayaran.
      await tx.execute(
        sql`select pg_advisory_xact_lock(${candidate.idBooking})`,
      )

      const [payment] = await tx
        .select({
          idPembayaran: pembayaran.idPembayaran,
          idJastip: pembayaran.idJastip,
        })
        .from(pembayaran)
        .where(
          and(
            eq(pembayaran.idPembayaran, candidate.idPembayaran),
            eq(pembayaran.status, "unpaid"),
            isNotNull(pembayaran.batasPembayaran),
            lte(pembayaran.batasPembayaran, new Date()),
          ),
        )

      if (!payment) continue

      const [activeBooking] = await tx
        .select({ idBooking: booking.idBooking })
        .from(booking)
        .where(
          and(
            eq(booking.idBooking, candidate.idBooking),
            eq(booking.status, "scheduled"),
          ),
        )

      if (!activeBooking) continue

      // Kembalikan voucher yang dipakai booking ini.
      const usedVouchers = await tx
        .select({ idVoucher: detailVoucher.idVoucher })
        .from(detailVoucher)
        .where(eq(detailVoucher.idBooking, candidate.idBooking))

      for (const item of usedVouchers) {
        await tx
          .update(voucher)
          .set({ status: "unused", idKucing: null })
          .where(eq(voucher.idVoucher, item.idVoucher))
      }

      if (usedVouchers.length > 0) {
        await tx
          .delete(detailVoucher)
          .where(eq(detailVoucher.idBooking, candidate.idBooking))
      }

      // Kembalikan stok jastip dan lepas FK pembayaran -> jastip sebelum
      // menghapus jastipnya.
      if (payment.idJastip) {
        const jastipItems = await tx
          .select({
            idBarangJastip: detailJastip.idBarangJastip,
            jumlah: detailJastip.jumlah,
          })
          .from(detailJastip)
          .where(eq(detailJastip.idJastip, payment.idJastip))

        for (const item of jastipItems) {
          await tx
            .update(barangJastip)
            .set({ stok: sql`${barangJastip.stok} + ${item.jumlah}` })
            .where(eq(barangJastip.idBarangJastip, item.idBarangJastip))
        }

        await tx
          .update(pembayaran)
          .set({ idJastip: null })
          .where(eq(pembayaran.idPembayaran, payment.idPembayaran))

        await tx
          .delete(detailJastip)
          .where(eq(detailJastip.idJastip, payment.idJastip))

        await tx
          .delete(jastip)
          .where(eq(jastip.idJastip, payment.idJastip))
      }

      // Pengajuan yang masih menunggu tidak relevan lagi.
      await tx
        .update(pengajuanBooking)
        .set({ status: "ditolak" })
        .where(
          and(
            eq(pengajuanBooking.idBooking, candidate.idBooking),
            eq(pengajuanBooking.status, "pending"),
          ),
        )

      await tx
        .update(booking)
        .set({ status: "expired" })
        .where(eq(booking.idBooking, candidate.idBooking))

      expired += 1
    }

    return { expired }
  })
}
