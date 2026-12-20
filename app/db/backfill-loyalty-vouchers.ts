import { config } from "dotenv";
import { resolve } from "path";
import { asc, eq } from "drizzle-orm";

config({ path: resolve(process.cwd(), ".env") });
config({ path: resolve(process.cwd(), ".env.local"), override: true });

async function main() {
  const { db } = await import("./index");
  const { getTxDb } = await import("./transaction");
  const { kucing, pelanggan, voucher } = await import("./schema");

  const cats = await db
    .select({
      idKucing: kucing.idKucing,
      nama: kucing.nama,
      hitungKunjungan: kucing.hitungKunjungan,
      phone: pelanggan.phone,
    })
    .from(kucing)
    .innerJoin(pelanggan, eq(kucing.idPelanggan, pelanggan.idPelanggan))
    .orderBy(asc(kucing.idKucing));

  const catIds = new Set(cats.map((cat) => cat.idKucing));
  const allVouchers = await db
    .select({
      idVoucher: voucher.idVoucher,
      idKucing: voucher.idKucing,
      kodeVoucher: voucher.kodeVoucher,
    })
    .from(voucher);

  // Beberapa data lama punya kode LOYAL...-KUCING{id} tetapi idKucing-nya salah.
  // Kode voucher adalah sumber kebenaran untuk kepemilikan kucing.
  const repairs = allVouchers.flatMap((item) => {
    const match = /^LOYAL\d+-KUCING(\d+)$/i.exec(item.kodeVoucher);
    if (!match) return [];
    const targetId = Number(match[1]);
    if (!catIds.has(targetId) || item.idKucing === targetId) return [];
    return [{
      idVoucher: item.idVoucher,
      idKucing: targetId,
      kodeVoucher: item.kodeVoucher,
      fromId: item.idKucing,
    }];
  });

  const existingCodes = new Set(
    allVouchers.map((item) => item.kodeVoucher.toUpperCase()),
  );

  const missing: Array<{
    idKucing: number;
    kodeVoucher: string;
  }> = [];

  for (const cat of cats) {
    const visits = Number(cat.hitungKunjungan ?? 0);
    for (let count = 10; count <= visits; count += 10) {
      const kodeVoucher = `LOYAL${count}-KUCING${cat.idKucing}`;
      if (existingCodes.has(kodeVoucher.toUpperCase())) continue;
      existingCodes.add(kodeVoucher.toUpperCase());
      missing.push({ idKucing: cat.idKucing, kodeVoucher });
    }
  }

  if (repairs.length === 0 && missing.length === 0) {
    console.log("Tidak ada voucher loyalty lama yang perlu diperbaiki atau dibuat.");
    return;
  }

  await getTxDb().transaction(async (tx) => {
    for (const item of repairs) {
      await tx
        .update(voucher)
        .set({ idKucing: item.idKucing })
        .where(eq(voucher.idVoucher, item.idVoucher));
    }

    for (const item of missing) {
      await tx.insert(voucher).values({
        idKucing: item.idKucing,
        kodeVoucher: item.kodeVoucher,
        status: "unused",
        tipeDiskon: "persen",
        nilaiDiskon: 100,
      });
    }
  });

  for (const item of repairs) {
    console.log(
      `Diperbaiki: ${item.kodeVoucher} dari kucing #${item.fromId} ke kucing #${item.idKucing}`,
    );
  }
  console.log(`Berhasil membuat ${missing.length} voucher loyalty lama:`);
  for (const item of missing) {
    const cat = cats.find((row) => row.idKucing === item.idKucing);
    console.log(`- ${item.kodeVoucher} (${cat?.nama ?? "kucing"} / ${cat?.phone ?? "-"})`);
  }
}

main().catch((error) => {
  console.error("Gagal backfill voucher loyalty:", error);
  process.exit(1);
});
