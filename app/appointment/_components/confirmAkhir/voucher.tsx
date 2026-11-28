"use client"

import type { HasilCekVoucher, StatusVoucherDb } from "@/app/lib/voucher/types"
import { formatRupiah } from "../jastip/_components/listBarang"
import type { ValidasiVoucher } from "./useValidasiVoucher"

export interface RincianDiskon {
    kode: string
    nominal: number
}

export type StatusTampilanVoucher =
    | StatusVoucherDb
    | "kosong"
    | "mengecek"
    | "duplikat"
    | "gagal"

function normalisasiKode(raw: string): string {
    return raw.trim().toUpperCase()
}

// Status kode yang sama hanya dihitung sekali, mengikuti aturan di server.
export function statusTampilanVoucher(
    values: string[],
    validasi: ValidasiVoucher,
): StatusTampilanVoucher[] {
    const seen = new Set<string>()

    return values.map((raw) => {
        const kode = normalisasiKode(raw)
        if (!kode) return "kosong"
        if (seen.has(kode)) return "duplikat"
        seen.add(kode)

        if (validasi.error) return "gagal"

        const hasil = validasi.hasil[kode]
        if (!hasil) return "mengecek"

        return hasil.status
    })
}

export function rincianDiskonVoucher(
    vouchers: string[],
    subtotal: number,
    hasil: Record<string, HasilCekVoucher>,
): RincianDiskon[] {
    const statuses = statusTampilanVoucher(vouchers, { hasil, isLoading: false, error: null })
    const hasilDiskon: RincianDiskon[] = []

    vouchers.forEach((raw, index) => {
        if (statuses[index] !== "valid") return

        const kode = normalisasiKode(raw)
        const item = hasil[kode]
        if (!item || item.status !== "valid") return

        const nominal =
            item.tipeDiskon === "persen"
                ? Math.floor((subtotal * (item.nilaiDiskon ?? 0)) / 100)
                : (item.nilaiDiskon ?? 0)

        hasilDiskon.push({ kode, nominal: Math.max(0, nominal) })
    })

    return hasilDiskon
}

export function hitungDiskonVoucher(
    vouchers: string[],
    subtotal: number,
    hasil: Record<string, HasilCekVoucher>,
): number {
    const total = rincianDiskonVoucher(vouchers, subtotal, hasil).reduce(
        (acc, item) => acc + item.nominal,
        0
    )
    return Math.min(total, subtotal)
}

const PESAN_STATUS: Record<StatusTampilanVoucher, string> = {
    kosong: "",
    mengecek: "Mengecek kode voucher...",
    valid: "Kode voucher valid",
    "tidak-valid": "Kode voucher tidak valid",
    digunakan: "Kode voucher sudah digunakan",
    duplikat: "Kode voucher duplikat",
    gagal: "Gagal mengecek voucher",
}

const WARNA_INPUT: Record<StatusTampilanVoucher, string> = {
    kosong: "border-[#E4E5DA] focus:border-green-800",
    mengecek: "border-[#E4E5DA] focus:border-green-800",
    valid: "border-green-600 focus:border-green-800",
    "tidak-valid": "border-red-400 focus:border-red-500",
    digunakan: "border-red-400 focus:border-red-500",
    duplikat: "border-amber-400 focus:border-amber-500",
    gagal: "border-red-400 focus:border-red-500",
}

const WARNA_PESAN: Record<StatusTampilanVoucher, string> = {
    kosong: "",
    mengecek: "text-[#737A70]",
    valid: "text-green-700",
    "tidak-valid": "text-red-600",
    digunakan: "text-red-600",
    duplikat: "text-amber-600",
    gagal: "text-red-600",
}

interface VoucherInputProps {
    values: string[]
    onChange: (values: string[]) => void
    subtotal?: number
    statuses: StatusTampilanVoucher[]
    hasil: Record<string, HasilCekVoucher>
}

export default function VoucherInput({
    values,
    onChange,
    subtotal,
    statuses,
    hasil,
}: VoucherInputProps) {
    const update = (index: number, value: string) => {
        const next = [...values]
        next[index] = value
        onChange(next)
    }

    const add = () => onChange([...values, ""])

    const remove = (index: number) => {
        const next = values.filter((_, i) => i !== index)
        onChange(next.length ? next : [""])
    }

    return (
        <div className="flex flex-col gap-3">
            <h2 className="font-fraunces text-[18px] text-[#233D31]">Kode Voucher</h2>
            <div className="flex flex-col gap-2">
                {values.map((value, index) => {
                    const status = statuses[index]
                    const kode = normalisasiKode(value)
                    const item = hasil[kode]
                    const nominal =
                        status === "valid" && item?.status === "valid"
                            ? item.tipeDiskon === "persen"
                                ? Math.floor((subtotal ?? 0) * (item.nilaiDiskon ?? 0) / 100)
                                : (item.nilaiDiskon ?? 0)
                            : 0

                    return (
                        <div key={index} className="flex flex-col gap-1">
                            <div className="flex gap-2">
                                <input
                                    id={`voucher-${index}`}
                                    type="text"
                                    value={value}
                                    onChange={(e) => update(index, e.target.value)}
                                    placeholder="Masukkan kode voucher"
                                    aria-invalid={
                                        status === "tidak-valid" ||
                                        status === "digunakan" ||
                                        status === "duplikat" ||
                                        status === "gagal"
                                    }
                                    aria-describedby={
                                        status === "kosong" ? undefined : `voucher-status-${index}`
                                    }
                                    className={`flex-1 rounded-[10px] border px-4 py-2 font-dmsans text-[13px] text-[#233D31] outline-none ${WARNA_INPUT[status]}`}
                                />
                                {values.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => remove(index)}
                                        className="rounded-[10px] border border-[#E4E5DA] px-3 font-dmsans text-[13px] text-[#737A70] hover:bg-[#F5F5F0]"
                                    >
                                        Hapus
                                    </button>
                                )}
                            </div>
                            {status !== "kosong" && (
                                <p
                                    id={`voucher-status-${index}`}
                                    className={`font-dmsans text-[11px] ${WARNA_PESAN[status]}`}
                                >
                                    {PESAN_STATUS[status]}
                                    {status === "valid" && nominal > 0
                                        ? ` - potongan ${formatRupiah(nominal)}`
                                        : ""}
                                </p>
                            )}
                        </div>
                    )
                })}
            </div>
            <button
                type="button"
                onClick={add}
                className="self-start font-dmsans text-[13px] font-bold text-green-800 hover:underline"
            >
                + Tambah voucher
            </button>
        </div>
    )
}
