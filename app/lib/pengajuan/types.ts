export type JenisPengajuan = "pembatalan" | "reschedule";

export interface PendingPengajuan {
    jenis: JenisPengajuan;
    tanggalReschedule: string | null;
}

export interface BookingLookupResult {
    idBooking: number;
    customerName: string;
    phone: string;
    currentDate: string;
    cats: Array<{ name: string; service: string }>;
    pendingRequest: PendingPengajuan | null;
}

export interface ReschedulePayload {
    idBooking: number;
    phone: string;
    tanggalReschedule: string;
    alasan: string;
}

export interface CancellationPayload {
    idBooking: number;
    phone: string;
    alasan: string;
}

export interface RescheduleResult {
    idPengajuan: number;
    status: "pending";
    jenisPengajuan: "reschedule";
    tanggalReschedule: string;
}

export interface CancellationResult {
    idPengajuan: number;
    status: "pending";
    jenisPengajuan: "pembatalan";
}

export type PengajuanResult = RescheduleResult | CancellationResult;
