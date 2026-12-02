export interface JastipOrderItem {
  idDetailJastip: number;
  kode: string;
  namaBarang: string;
  jumlah: number;
  subtotal: number;
  gambar: string | null;
}

export interface JastipOrderPayment {
  idPembayaran: number;
  metodePembayaran: "QRIS" | "COD";
  status: "Paid" | "unpaid" | "waiting_verification" | "rejected";
  totalHarga: number;
  hargaSetelahDiskon: number;
  waktuPembayaran: string | null;
  booking: {
    idBooking: number;
    jadwal: string;
    slot: number;
    status: "pending" | "scheduled" | "canceled";
  } | null;
}

export interface JastipOrder {
  idJastip: number;
  totalHarga: number;
  pelanggan: {
    idPelanggan: number;
    nama: string;
    email: string | null;
    phone: string;
    alamat: string;
  } | null;
  items: JastipOrderItem[];
  payments: JastipOrderPayment[];
}

export function formatRupiah(value: number | string) {
  return Number(value || 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
}

export function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}