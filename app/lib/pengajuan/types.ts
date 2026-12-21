export type JenisPengajuan = "pembatalan" | "reschedule";

export type StatusPengajuan = "pending" | "disetujui" | "ditolak";

export interface PendingPengajuan {
    jenis: JenisPengajuan;
    tanggalReschedule: string | null;
}

export interface LastPengajuan {
    jenis: JenisPengajuan;
    status: Exclude<StatusPengajuan, "pending">;
    tanggalReschedule: string | null;
}

export interface LoyaltyVoucherNotice {
    kodeVoucher: string;
    catName: string;
    visitCount: number;
}

export interface BookingLookupResult {
    idBooking: number;
    idPembayaran: number | null;
    customerName: string;
    phone: string;
    currentDate: string;
    bookingStatus: "pending" | "scheduled" | "canceled";
    cats: Array<{ name: string; service: string }>;
    pendingRequest: PendingPengajuan | null;
    lastRequest: LastPengajuan | null;
    loyaltyVouchers: LoyaltyVoucherNotice[];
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

// Data yang ditampilkan pada panel persetujuan admin.
export interface AdminPengajuanItem {
    idPengajuan: number;
    idBooking: number;
    jenis: JenisPengajuan;
    tanggalReschedule: string | null;
    alasan: string;
    status: StatusPengajuan;
    jadwalSaatIni: string;
    bookingStatus: "pending" | "scheduled" | "canceled";
    customerName: string;
    phone: string;
    cats: Array<{ name: string; service: string }>;
}

export interface ReviewPengajuanResult {
    idPengajuan: number;
    idBooking: number;
    status: Exclude<StatusPengajuan, "pending">;
    jadwal: string;
    bookingStatus: "pending" | "scheduled" | "canceled";
}
