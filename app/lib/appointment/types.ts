export interface AppointmentCustomerPayload {
    name: string;
    phone: string;
    alamat: string;
}

export interface AppointmentCatPayload {
    name: string;
    ras: string;
    age: string;
    gender: string;
    selectedServiceId: string;
}

export interface AppointmentJastipItemPayload {
    id: string;
    jumlah: number;
}

// Frontend boleh mengirim ringkasan lengkap, tetapi service hanya memakai id + jumlah.
export interface AppointmentJastipPayload {
    pesanan: AppointmentJastipItemPayload[];
}

export interface AppointmentPayload {
    customer: AppointmentCustomerPayload;
    cats: AppointmentCatPayload[];
    date: string | null;
    jastip: AppointmentJastipPayload | null;
    vouchers: string[];
}

export interface AppointmentResult {
    idBooking: number | null;
    idPembayaran: number;
    totalPembayaran: number;
}
