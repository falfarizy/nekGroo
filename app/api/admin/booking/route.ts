import { NextRequest, NextResponse } from "next/server"
import { db } from "@/app/db"
import { booking, pelanggan, detailBooking, kucing, grooming, pembayaran, pengajuanBooking } from "@/app/db/schema"
import { getSession } from "@/app/lib/auth"
import { and, eq, asc } from "drizzle-orm"

export async function GET() {
  const session = await getSession()

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const bookings = await db
      .select()
      .from(booking)
      .orderBy(asc(booking.jadwal))

    const customers = await db.select().from(pelanggan)
    const details = await db
      .select({
        detail: detailBooking,
        kucing: kucing,
        grooming: grooming
      })
      .from(detailBooking)
      .leftJoin(
        kucing,
        eq(detailBooking.idKucing, kucing.idKucing)
      )
      .leftJoin(
        grooming,
        eq(detailBooking.idGrooming, grooming.idGrooming)
      )

    const payments = await db.select().from(pembayaran)

    const result = bookings.map(item => ({
      ...item,
      pelanggan: customers.find(
        customer => customer.idPelanggan === item.idPelanggan
      ) ?? null,
      detailBooking: details
        .filter(detail => detail.detail.idBooking === item.idBooking)
        .map(detail => ({
          ...detail.detail,
          kucing: detail.kucing,
          grooming: detail.grooming
        })),
      pembayaran: payments.filter(
        payment => payment.idBooking === item.idBooking
      )
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error("GET booking error:", error)

    return NextResponse.json(
      { message: "Gagal mengambil data booking" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const body = await request.json()

    const idBooking = Number(body.idBooking)
    const alasan = body.alasan

    if (
      !Number.isInteger(idBooking) ||
      idBooking <= 0 ||
      typeof alasan !== "string" ||
      !alasan.trim()
    ) {
      return NextResponse.json(
        { message: "ID booking dan alasan wajib diisi" },
        { status: 400 }
      )
    }

    const [existingBooking] = await db
      .select()
      .from(booking)
      .where(eq(booking.idBooking, idBooking))
      .limit(1)

    if (!existingBooking) {
      return NextResponse.json(
        { message: "Booking tidak ditemukan" },
        { status: 404 }
      )
    }

    if (existingBooking.status !== "scheduled") {
      return NextResponse.json(
        {
          message:
            existingBooking.status === "expired"
              ? "Booking sudah kedaluwarsa"
              : "Booking sudah dibatalkan"
        },
        { status: 409 }
      )
    }

    const result = await db.transaction(async tx => {
      const [updated] = await tx
        .update(booking)
        .set({ status: "canceled" })
        .where(eq(booking.idBooking, idBooking))
        .returning()

      // Pembatalan langsung oleh admin menutup pengajuan customer yang
      // masih menunggu agar tidak muncul lagi di panel persetujuan.
      await tx
        .update(pengajuanBooking)
        .set({ status: "ditolak" })
        .where(
          and(
            eq(pengajuanBooking.idBooking, idBooking),
            eq(pengajuanBooking.status, "pending")
          )
        )

      await tx.insert(pengajuanBooking).values({
        idBooking,
        jenisPengajuan: "pembatalan",
        alasan: alasan.trim(),
        status: "disetujui"
      })

      return updated
    })

    return NextResponse.json({
      message: "Booking berhasil dibatalkan",
      booking: result
    })
  } catch (error) {
    console.error("PATCH booking error:", error)

    return NextResponse.json(
      { message: "Gagal membatalkan booking" },
      { status: 500 }
    )
  }
}