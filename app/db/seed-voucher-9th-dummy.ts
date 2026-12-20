import { config } from "dotenv";
import { resolve } from "path";
import { and, eq, inArray } from "drizzle-orm";

config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), ".env.local"), override: true });

async function main() {
  const { db } = await import("./index");
  const { getTxDb } = await import("./transaction");
  const { pelanggan, kucing, grooming, booking, detailBooking, pembayaran, voucher } = await import("./schema");

  const phone = "081299990020";
  const date = "2026-12-22";
  const slot = 1;

  const existing = await db.select({ id: pelanggan.idPelanggan }).from(pelanggan).where(eq(pelanggan.phone, phone)).limit(1);
  if (existing.length > 0) {
    const [cust] = existing;
    const cats = await db.select({ id: kucing.idKucing, nama: kucing.nama, hitungKunjungan: kucing.hitungKunjungan }).from(kucing).where(eq(kucing.idPelanggan, cust.id));
    const books = await db.select({ id: booking.idBooking, status: booking.status, jadwal: booking.jadwal }).from(booking).where(eq(booking.idPelanggan, cust.id));
    const catIds = cats.map((c) => c.id);
    const vouchers = catIds.length ? await db.select({ kode: voucher.kodeVoucher, status: voucher.status }).from(voucher).where(inArray(voucher.idKucing, catIds)) : [];
    console.log("[SKIP] Dummy sudah ada (phone " + phone + ").");
    for (const c of cats) console.log("  Kucing: " + c.nama + " (id " + c.id + ", hitungKunjungan=" + c.hitungKunjungan + ")");
    for (const b of books) console.log("  Booking #" + b.id + " (" + b.status + ", " + b.jadwal + ") -> lookup /cancel pakai ID ini + phone " + phone);
    for (const v of vouchers) console.log("  Voucher: " + v.kode + " [" + v.status + "]");
    console.log("");
    console.log("Kalau mau reset dummy ini, hapus data pelanggan/booking terkait dulu lalu jalankan script lagi.");
    return;
  }

  const groomingRow = await db.select().from(grooming).where(and(eq(grooming.jenis, "daily"), eq(grooming.kategori, "adult"))).limit(1);
  const g = groomingRow[0];
  if (!g) { console.log("Data grooming daily/adult belum ada. Jalankan db:seed dulu."); return; }

  const slotTaken = await db.select({ id: booking.idBooking }).from(booking).where(and(eq(booking.jadwal, date), eq(booking.slot, slot), inArray(booking.status, ["pending", "scheduled"]))).limit(1);
  if (slotTaken.length > 0) { console.log("Slot " + slot + " tanggal " + date + " sudah terpakai. Ubah tanggal/slot di script."); return; }

  await getTxDb().transaction(async (tx) => {
    const [cust] = await tx.insert(pelanggan).values({ nama: "Tes Grooming 10", email: "tes.grooming10@dummy.nekgroo.test", phone, alamat: "Yogyakarta (dummy tes grooming ke-10)" }).returning({ id: pelanggan.idPelanggan });
    const [cat] = await tx.insert(kucing).values({ nama: "Ciko (Tes 9x)", ras: "Domestic", kategori: "adult", jenisKelamin: "Jantan", hitungKunjungan: 9, idPelanggan: cust.id }).returning({ id: kucing.idKucing });

    // Booking pending + pembayaran waiting_verification.
    // Saat admin approve, hitungKunjungan naik jadi 10 dan voucher LOYAL10-KUCING{id} otomatis dibuat.
    const [book] = await tx.insert(booking).values({ idPelanggan: cust.id, jadwal: date, slot, status: "pending" }).returning({ id: booking.idBooking });
    await tx.insert(detailBooking).values({ idBooking: book.id, idGrooming: g.idGrooming, idKucing: cat.id, kategoriUmur: "Adult", hargaLayanan: g.harga });
    const total = Number(g.harga) + 5000;
    const [pay] = await tx.insert(pembayaran).values({ idBooking: book.id, idJastip: null, totalHarga: g.harga, jumlahDiskon: 0, hargaSetelahDiskon: total, metodePembayaran: "QRIS", status: "waiting_verification", waktuPembayaran: new Date() }).returning({ id: pembayaran.idPembayaran });
    await tx.update(booking).set({ idPembayaran: pay.id }).where(eq(booking.idBooking, book.id));

    console.log("Dummy grooming ke-9 berhasil dibuat (siap diuji jadi ke-10).");
    console.log("");
    console.log("Data dummy:");
    console.log("- Nama pelanggan : Tes Grooming 10");
    console.log("- No. telepon    : " + phone);
    console.log("- Kucing         : Ciko (Tes 9x) (id " + cat.id + ", hitungKunjungan=9)");
    console.log("- Booking ID     : " + book.id + " (pending, " + date + ", slot " + slot + ")");
    console.log("- Pembayaran ID  : " + pay.id + " (waiting_verification)");
    console.log("");
    console.log("Cara tes notif popup voucher:");
    console.log("1. Buka Admin > Booking, cari booking ini lalu approve/verifikasi pembayaran.");
    console.log("2. Setelah approve, hitungKunjungan jadi 10 dan voucher LOYAL10-KUCING" + cat.id + " otomatis dibuat.");
    console.log("3. Buka halaman /cancel (Kelola Booking) sebagai user.");
    console.log("4. Masukkan ID Booking = " + book.id + " dan No. telepon = " + phone + ", lalu klik Cari Booking.");
    console.log("5. Popup notif voucher akan muncul (kode bisa di-copy).");
  });
}

main().catch((e) => { console.error("Gagal membuat dummy:", e); process.exit(1); });
