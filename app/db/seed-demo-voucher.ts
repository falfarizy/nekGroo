import { config } from "dotenv";
import { resolve } from "path";
import { and, eq, like, sql } from "drizzle-orm";

config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), ".env.local"), override: true });

// Data demo untuk presentasi: 5 pelanggan dengan kucing yang sudah menjalani
// grooming 9 kali. Saat user membuat appointment ke-10 lewat form (nama kucing
// dan nomor telepon harus sama), verifyPayment admin akan menaikkan counter ke
// 10 dan membuat voucher loyalty. Jalankan ulang script ini untuk reset counter
// ke 9 setelah satu kali dipakai demo.
const DEMO = [
    {
        phone: "081299990031",
        customer: "Pelanggan Demo 1",
        email: "demo.voucher.1@nekgroo.test",
        catName: "Milo Demo",
        gender: "Jantan",
    },
    {
        phone: "081299990032",
        customer: "Pelanggan Demo 2",
        email: "demo.voucher.2@nekgroo.test",
        catName: "Oyen Demo",
        gender: "Jantan",
    },
    {
        phone: "081299990033",
        customer: "Pelanggan Demo 3",
        email: "demo.voucher.3@nekgroo.test",
        catName: "Ciko Demo",
        gender: "Jantan",
    },
    {
        phone: "081299990034",
        customer: "Pelanggan Demo 4",
        email: "demo.voucher.4@nekgroo.test",
        catName: "Luna Demo",
        gender: "Betina",
    },
    {
        phone: "081299990035",
        customer: "Pelanggan Demo 5",
        email: "demo.voucher.5@nekgroo.test",
        catName: "Mochi Demo",
        gender: "Betina",
    },
] as const;

async function main() {
    const { getTxDb } = await import("./transaction");
    const { kucing, pelanggan, voucher } = await import("./schema");

    const hasil: Array<{
        phone: string;
        customer: string;
        catName: string;
        idKucing: number;
        voucher: string;
    }> = [];

    await getTxDb().transaction(async (tx) => {
        for (const item of DEMO) {
            let [customer] = await tx
                .select({ id: pelanggan.idPelanggan })
                .from(pelanggan)
                .where(eq(pelanggan.phone, item.phone))
                .limit(1);

            if (!customer) {
                [customer] = await tx
                    .insert(pelanggan)
                    .values({
                        nama: item.customer,
                        email: item.email,
                        phone: item.phone,
                        alamat: "Yogyakarta (data demo voucher)",
                    })
                    .returning({ id: pelanggan.idPelanggan });
            }

            if (!customer) {
                throw new Error(`Gagal membuat pelanggan ${item.phone}`);
            }

            let [cat] = await tx
                .select({ id: kucing.idKucing })
                .from(kucing)
                .where(
                    and(
                        eq(kucing.idPelanggan, customer.id),
                        sql`lower(trim(${kucing.nama})) = lower(trim(${item.catName}))`,
                    ),
                )
                .limit(1);

            if (!cat) {
                [cat] = await tx
                    .insert(kucing)
                    .values({
                        nama: item.catName,
                        ras: "Domestic",
                        kategori: "adult",
                        jenisKelamin: item.gender,
                        hitungKunjungan: 9,
                        idPelanggan: customer.id,
                    })
                    .returning({ id: kucing.idKucing });
            }

            if (!cat) {
                throw new Error(`Gagal membuat kucing ${item.catName}`);
            }

            // Reset counter agar tiap demo bisa dimulai dari grooming ke-9.
            await tx
                .update(kucing)
                .set({ hitungKunjungan: 9 })
                .where(eq(kucing.idKucing, cat.id));

            // Voucher dari demo sebelumnya dikembalikan ke unused supaya popup
            // tetap muncul saat script dijalankan ulang.
            await tx
                .update(voucher)
                .set({ status: "unused" })
                .where(
                    and(
                        eq(voucher.idKucing, cat.id),
                        like(voucher.kodeVoucher, "LOYAL%"),
                    ),
                );

            hasil.push({
                phone: item.phone,
                customer: item.customer,
                catName: item.catName,
                idKucing: cat.id,
                voucher: `LOYAL10-KUCING${cat.id}`,
            });
        }
    });

    console.log("5 data demo grooming ke-9 siap dipakai.\n");
    console.log("Nomor telepon dan nama kucing yang harus diketik di form:");
    for (const row of hasil) {
        console.log(
            `- ${row.phone} | ${row.customer} | kucing: ${row.catName} ` +
                `(id ${row.idKucing}, hitungKunjungan=9) -> ${row.voucher}`,
        );
    }

    console.log("\nCara demo popup voucher:");
    console.log("1. Buka form appointment, isi nama + nomor telepon sesuai daftar di atas.");
    console.log("2. Tambahkan kucing dengan nama persis sama (mis. 'Milo Demo').");
    console.log("3. Lanjut sampai halaman QRIS dan BIARKAN halaman itu terbuka.");
    console.log("4. Klik 'Lapor Pembayaran' di halaman QRIS.");
    console.log("5. Di tab lain, buka Admin > Booking/Pembayaran lalu setujui pembayaran terbaru.");
    console.log("6. Tanpa refresh, popup voucher muncul di halaman QRIS user.");
    console.log("\nDemo ulang: jalankan 'npm run db:seed-demo-voucher' lagi untuk reset ke 9.");
}

main().catch((error) => {
    console.error("Gagal membuat data demo voucher:", error);
    process.exit(1);
});
