export type Pengajuan = {
    idPengajuan: number
    idBooking: number
    jenis: "reschedule" | "pembatalan"
    tanggalReschedule: string | null
    alasan: string
    status: "pending" | "disetujui" | "ditolak"
    jadwalSaatIni: string
    bookingStatus: "scheduled" | "canceled" | "expired"
    customerName: string
    phone: string
    cats: Array<{ name: string; service: string }>
}

export type Filter = "pending" | "disetujui" | "ditolak" | "semua"
export type ReviewAction = "disetujui" | "ditolak"

export const filters: Array<{ value: Filter; label: string }> = [
    { value: "pending", label: "Menunggu" },
    { value: "disetujui", label: "Disetujui" },
    { value: "ditolak", label: "Ditolak" },
    { value: "semua", label: "Semua" }
]

export function formatDate(date: string | null) {
    if (!date) return "-"

    const parsed = new Date(`${date}T00:00:00.000+07:00`)
    if (Number.isNaN(parsed.getTime())) return date

    return parsed.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta"
    })
}
