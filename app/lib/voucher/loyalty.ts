import { and, eq, inArray } from "drizzle-orm";

import { getTxDb } from "@/app/db/transaction";
import { detailBooking, kucing, voucher } from "@/app/db/schema";
import type { LoyaltyVoucherNotice } from "@/app/lib/pengajuan/types";

// Voucher loyalty dibuat otomatis saat verifikasi grooming kelipatan ke-10.
// Fungsi ini dipakai ulang oleh halaman user (Booking lookup & notifikasi realtime).
export async function getLoyaltyVouchersForBookings(
    idBookings: number[],
): Promise<LoyaltyVoucherNotice[]> {
    const uniqueBookingIds = [...new Set(idBookings)].filter(
        (id) => Number.isInteger(id) && id > 0,
    );
    if (uniqueBookingIds.length === 0) return [];

    const db = getTxDb();
    const catRows = await db
        .select({
            idKucing: kucing.idKucing,
            name: kucing.nama,
            hitungKunjungan: kucing.hitungKunjungan,
        })
        .from(detailBooking)
        .innerJoin(kucing, eq(detailBooking.idKucing, kucing.idKucing))
        .where(inArray(detailBooking.idBooking, uniqueBookingIds));

    const catIds = [...new Set(catRows.map((cat) => cat.idKucing))];
    if (catIds.length === 0) return [];

    const voucherRows = await db
        .select({
            idKucing: voucher.idKucing,
            kodeVoucher: voucher.kodeVoucher,
        })
        .from(voucher)
        .where(
            and(
                inArray(voucher.idKucing, catIds),
                eq(voucher.status, "unused"),
            ),
        );

    const notices: LoyaltyVoucherNotice[] = [];
    const seenCodes = new Set<string>();

    for (const cat of catRows) {
        const visitCount = Number(cat.hitungKunjungan ?? 0);
        const catVouchers = voucherRows.filter(
            (item) =>
                item.idKucing === cat.idKucing &&
                item.kodeVoucher.toUpperCase().startsWith("LOYAL"),
        );

        for (const item of catVouchers) {
            if (seenCodes.has(item.kodeVoucher)) continue;
            seenCodes.add(item.kodeVoucher);
            notices.push({
                kodeVoucher: item.kodeVoucher,
                catName: cat.name,
                visitCount,
            });
        }
    }

    return notices;
}
