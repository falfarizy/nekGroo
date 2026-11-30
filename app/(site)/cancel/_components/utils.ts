import type {
    BookingLookupResult,
    PengajuanResult,
} from "@/app/lib/pengajuan/types"

export type PengajuanMode = "reschedule" | "cancel"

export function getErrorMessage(data: unknown, fallback: string): string {
    if (
        data &&
        typeof data === "object" &&
        "error" in data &&
        typeof (data as { error?: unknown }).error === "string"
    ) {
        return (data as { error: string }).error
    }

    return fallback
}

export function isBooking(value: unknown): value is BookingLookupResult {
    return (
        Boolean(value) &&
        typeof value === "object" &&
        typeof (value as BookingLookupResult).idBooking === "number" &&
        typeof (value as BookingLookupResult).currentDate === "string"
    )
}

export function isPengajuanResult(value: unknown): value is PengajuanResult {
    if (!value || typeof value !== "object") return false

    const result = value as PengajuanResult
    return (
        typeof result.idPengajuan === "number" &&
        result.status === "pending" &&
        (result.jenisPengajuan === "reschedule" ||
            result.jenisPengajuan === "pembatalan")
    )
}

export const inputClass =
    "w-full rounded-[10px] border border-gray-200 bg-white px-4 py-3 font-dmsans text-[14px] text-[#233D31] outline-none focus:border-green-800"
export const primaryButtonClass =
    "h-[50] w-full rounded-[20px] bg-green-800 font-dmsans text-[14px] font-bold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:bg-gray-400 disabled:hover:bg-gray-400"
export const secondaryButtonClass =
    "h-[50] w-full rounded-[20px] border-2 border-green-800 font-dmsans text-[14px] font-bold text-green-800 hover:bg-green-800 hover:text-white"
