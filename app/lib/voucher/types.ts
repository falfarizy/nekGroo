// Tipe bersama untuk pengecekan voucher dari database.

export type TipeDiskon = "persen" | "nominal"

export type StatusVoucherDb = "valid" | "tidak-valid" | "digunakan"

export interface HasilCekVoucher {
    kode: string
    status: StatusVoucherDb
    tipeDiskon?: TipeDiskon
    nilaiDiskon?: number
}

export interface ResponsCekVoucher {
    hasil: HasilCekVoucher[]
}

export function normalisasiKodeVoucher(kode: string): string {
    return kode.trim().toUpperCase()
}
