import { NextRequest, NextResponse } from "next/server"
import { db } from "@/app/db"
import { penutupanToko } from "@/app/db/schema"
import { getSession } from "@/app/lib/auth"
import { and, desc, eq, gt, lt } from "drizzle-orm"

export async function GET() {
  const session = await getSession()

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const closures = await db
      .select()
      .from(penutupanToko)
      .orderBy(desc(penutupanToko.mulai))

    return NextResponse.json(closures)
  } catch (error) {
    console.error("GET toko error:", error)

    return NextResponse.json(
      { message: "Gagal mengambil data penutupan toko" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const body = await request.json()

    const mulai = new Date(body.mulai)
    const selesai = new Date(body.selesai)
    const alasan = body.alasan

    if (
      !Number.isFinite(mulai.getTime()) ||
      !Number.isFinite(selesai.getTime()) ||
      selesai <= mulai ||
      typeof alasan !== "string" ||
      !alasan.trim()
    ) {
      return NextResponse.json(
        { message: "Periode atau alasan penutupan tidak valid" },
        { status: 400 }
      )
    }

    const overlap = await db
      .select()
      .from(penutupanToko)
      .where(
        and(
          eq(penutupanToko.aktif, true),
          lt(penutupanToko.mulai, selesai),
          gt(penutupanToko.selesai, mulai)
        )
      )
      .limit(1)

    if (overlap.length > 0) {
      return NextResponse.json(
        {
          message: "Periode penutupan bertabrakan dengan periode lain"
        },
        { status: 409 }
      )
    }

    const [closure] = await db
      .insert(penutupanToko)
      .values({
        mulai,
        selesai,
        alasan: alasan.trim(),
        aktif: true
      })
      .returning()

    return NextResponse.json(closure, { status: 201 })
  } catch (error) {
    console.error("POST toko error:", error)

    return NextResponse.json(
      { message: "Gagal membuat penutupan toko" },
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

    const id = Number(body.idPenutupan)

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      typeof body.aktif !== "boolean"
    ) {
      return NextResponse.json(
        { message: "Data tidak valid" },
        { status: 400 }
      )
    }

    const [closure] = await db
      .update(penutupanToko)
      .set({ aktif: body.aktif })
      .where(eq(penutupanToko.idPenutupan, id))
      .returning()

    if (!closure) {
      return NextResponse.json(
        { message: "Data penutupan tidak ditemukan" },
        { status: 404 }
      )
    }

    return NextResponse.json(closure)
  } catch (error) {
    console.error("PATCH toko error:", error)

    return NextResponse.json(
      { message: "Gagal mengubah status penutupan toko" },
      { status: 500 }
    )
  }
}