import { NextRequest, NextResponse } from "next/server"
import { db } from "@/app/db"
import { booking, penutupanToko } from "@/app/db/schema"
import { getSession } from "@/app/lib/auth"
import {
  getJakartaToday,
  oneDayClosure,
  parseJakartaDay,
} from "@/app/lib/jakarta-date"
import { getClosureDates } from "@/app/lib/store-availability"
import { and, desc, eq, gt, inArray, lt } from "drizzle-orm"

type Closure = typeof penutupanToko.$inferSelect
type ClosureWithBookings = Closure & { affectedBookings: number }

// Hitung booking scheduled yang jatuh pada tanggal-tanggal yang ditutup.
async function withAffectedBookings(
  closures: Closure[]
): Promise<ClosureWithBookings[]> {
  if (closures.length === 0) return []

  const closureByDate = new Map<string, number>()
  closures.forEach((closure, index) => {
    for (const date of getClosureDates(closure.mulai, closure.selesai)) {
      if (!closureByDate.has(date)) closureByDate.set(date, index)
    }
  })

  const dates = [...closureByDate.keys()]
  const counts = closures.map(() => 0)

  if (dates.length > 0) {
    const rows = await db
      .select({ jadwal: booking.jadwal })
      .from(booking)
      .where(
        and(
          eq(booking.status, "scheduled"),
          inArray(booking.jadwal, dates)
        )
      )

    for (const row of rows) {
      const index = closureByDate.get(row.jadwal)
      if (index !== undefined) counts[index] += 1
    }
  }

  return closures.map((closure, index) => ({
    ...closure,
    affectedBookings: counts[index] ?? 0
  }))
}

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

    return NextResponse.json(await withAffectedBookings(closures))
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

    const tanggal = parseJakartaDay(body.tanggal)
    const alasan = body.alasan

    if (!tanggal || typeof alasan !== "string" || !alasan.trim()) {
      return NextResponse.json(
        { message: "Tanggal atau alasan penutupan tidak valid" },
        { status: 400 }
      )
    }

    if (tanggal < getJakartaToday()) {
      return NextResponse.json(
        { message: "Tanggal penutupan tidak boleh di masa lalu" },
        { status: 400 }
      )
    }

    // Selalu tutup tepat satu hari WIB. `selesai` pukul 00:00 hari berikutnya
    // dipakai sebagai batas eksklusif oleh getClosureDates().
    const { mulai, selesai } = oneDayClosure(tanggal)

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
          message: "Tanggal penutupan bertabrakan dengan penutupan lain"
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

    const [result] = await withAffectedBookings([closure])

    return NextResponse.json(result, { status: 201 })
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

    const [result] = await withAffectedBookings([closure])

    return NextResponse.json(result)
  } catch (error) {
    console.error("PATCH toko error:", error)

    return NextResponse.json(
      { message: "Gagal mengubah status penutupan toko" },
      { status: 500 }
    )
  }
}
