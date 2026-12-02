import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";

import { db } from "@/app/db";
import {
  barangJastip,
  booking,
  detailJastip,
  jastip,
  pelanggan,
  pembayaran,
} from "@/app/db/schema";
import { getSession } from "@/app/lib/auth";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const jastipRows = await db.select().from(jastip).orderBy(desc(jastip.idJastip));
    const customers = await db.select().from(pelanggan);

    const details = await db
      .select({
        detail: detailJastip,
        barang: barangJastip,
      })
      .from(detailJastip)
      .leftJoin(barangJastip, eq(detailJastip.idBarangJastip, barangJastip.idBarangJastip));

    const payments = await db
      .select({
        pembayaran,
        booking,
      })
      .from(pembayaran)
      .leftJoin(booking, eq(pembayaran.idBooking, booking.idBooking));

    const result = jastipRows.map((row) => {
      const customer = customers.find((c) => c.idPelanggan === row.idPelanggan) ?? null;
      const items = details
        .filter((d) => d.detail.idJastip === row.idJastip)
        .map((d) => ({
          idDetailJastip: d.detail.idDetailJastip,
          kode: d.barang?.kode ?? "-",
          namaBarang: d.barang?.namaBarang ?? "Barang tidak ditemukan",
          jumlah: d.detail.jumlah,
          subtotal: d.detail.subtotal,
          gambar: d.barang?.gambar ?? null,
        }));

      const relatedPayments = payments
        .filter((p) => p.pembayaran.idJastip === row.idJastip)
        .map((p) => ({
          idPembayaran: p.pembayaran.idPembayaran,
          metodePembayaran: p.pembayaran.metodePembayaran,
          status: p.pembayaran.status,
          totalHarga: p.pembayaran.totalHarga,
          hargaSetelahDiskon: p.pembayaran.hargaSetelahDiskon,
          waktuPembayaran: p.pembayaran.waktuPembayaran,
          booking: p.booking
            ? {
                idBooking: p.booking.idBooking,
                jadwal: p.booking.jadwal,
                slot: p.booking.slot,
                status: p.booking.status,
              }
            : null,
        }));

      return {
        idJastip: row.idJastip,
        totalHarga: row.totalHarga,
        pelanggan: customer,
        items,
        payments: relatedPayments,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET admin jastip-orders error:", error);
    return NextResponse.json(
      { message: "Gagal mengambil data pesanan jastip" },
      { status: 500 },
    );
  }
}
