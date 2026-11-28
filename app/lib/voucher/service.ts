import { inArray } from "drizzle-orm";

import { db } from "@/app/db/drizzle";
import { voucher } from "@/app/db/schema";

import { normalisasiKodeVoucher, type HasilCekVoucher } from "./types";

// Sumber kebenaran voucher ada di tabel `voucher`, bukan data hardcode di UI.
// Pengecekan ini hanya membaca; pemakaian voucher tetap divalidasi ulang
// secara transaksional di createAppointment.
export async function cekVoucherDiDb(kodes: string[]): Promise<HasilCekVoucher[]> {
    const unik = [...new Set(kodes.map(normalisasiKodeVoucher).filter(Boolean))];
    if (unik.length === 0) return [];

    const rows = await db
        .select({
            kode: voucher.kodeVoucher,
            status: voucher.status,
            tipeDiskon: voucher.tipeDiskon,
            nilaiDiskon: voucher.nilaiDiskon,
        })
        .from(voucher)
        .where(inArray(voucher.kodeVoucher, unik));

    const byKode = new Map(rows.map((row) => [row.kode, row]));

    return unik.map((kode) => {
        const row = byKode.get(kode);

        if (!row) return { kode, status: "tidak-valid" };
        if (row.status !== "unused") return { kode, status: "digunakan" };

        return {
            kode,
            status: "valid",
            tipeDiskon: row.tipeDiskon,
            nilaiDiskon: Number(row.nilaiDiskon),
        };
    });
}
