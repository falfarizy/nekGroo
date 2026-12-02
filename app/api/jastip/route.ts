import { connection } from "next/server";
import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";

import { db } from "@/app/db";
import { barangJastip } from "@/app/db/schema";

const KATEGORI_BY_KODE: Record<string, string> = {
  "whiskas-400g": "Makanan",
  excel: "Makanan",
  growssy: "Makanan",
  markotops: "Pasir",
  "markotops-tofusoya": "Pasir",
  "dr-litter": "Pasir",
  beauty: "Pasir",
  flucat: "Kesehatan",
  frontline: "Kesehatan",
};

function inferKategori(kode: string, nama: string): string {
  if (KATEGORI_BY_KODE[kode]) return KATEGORI_BY_KODE[kode];

  const lower = nama.toLowerCase();
  if (/makanan|whiskas|royal|excel|growssy|snack|kaleng/.test(lower)) return "Makanan";
  if (/pasir|litter|tofu|soya/.test(lower)) return "Pasir";
  if (/vitamin|obat|frontline|flucat|kutu|jamur/.test(lower)) return "Kesehatan";
  if (/mainan|toy/.test(lower)) return "Mainan";
  if (/sisir|sikat|shampoo|perawatan/.test(lower)) return "Perawatan";
  return "Lainnya";
}

export async function GET() {
  await connection();

  try {
    const products = await db
      .select()
      .from(barangJastip)
      .orderBy(asc(barangJastip.namaBarang));

    const mapped = products
      .map((product) => ({
        ...product,
        kategori: inferKategori(product.kode, product.namaBarang),
      }))
      // Tampilkan produk yang punya gambar atau termasuk katalog gambar jastip.
      .filter((product) => Boolean(product.gambar) || product.kode in KATEGORI_BY_KODE);

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("GET /api/jastip gagal:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data produk jastip" },
      { status: 500 },
    );
  }
}
