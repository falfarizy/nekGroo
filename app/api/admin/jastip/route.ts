import { NextRequest, NextResponse } from "next/server"
import { db } from "@/app/db"
import { barangJastip } from "@/app/db/schema"
import { getSession } from "@/app/lib/auth"
import { asc, eq } from "drizzle-orm"
import { randomUUID } from "crypto"

export async function GET() {
  const session = await getSession()

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const products = await db
      .select()
      .from(barangJastip)
      .orderBy(asc(barangJastip.namaBarang))

    return NextResponse.json(products)
  } catch (error) {
    console.error("GET jastip error:", error)

    return NextResponse.json(
      { message: "Gagal mengambil data produk" },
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

    const namaBarang = body.namaBarang
    const harga = Number(body.harga)
    const stok = Number(body.stok)

    if (
      typeof namaBarang !== "string" ||
      !namaBarang.trim() ||
      !Number.isFinite(harga) ||
      harga < 0 ||
      !Number.isInteger(stok) ||
      stok < 0
    ) {
      return NextResponse.json(
        { message: "Data produk tidak valid" },
        { status: 400 }
      )
    }

    const kode =
      typeof body.kode === "string" && body.kode.trim()
        ? body.kode.trim()
        : `jastip-${randomUUID()}`

    const [product] = await db
      .insert(barangJastip)
      .values({
        kode,
        namaBarang: namaBarang.trim(),
        harga,
        stok,
        gambar: body.gambar ?? null
      })
      .returning()

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error("POST jastip error:", error)

    return NextResponse.json(
      { message: "Gagal menambahkan produk" },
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
    const id = Number(body.idBarangJastip)

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID produk tidak valid" },
        { status: 400 }
      )
    }

    const data: {
      stok?: number
      harga?: number
      namaBarang?: string
      gambar?: string | null
    } = {}

    if (body.stok !== undefined) {
      const stok = Number(body.stok)

      if (!Number.isInteger(stok) || stok < 0) {
        return NextResponse.json(
          { message: "Stok tidak valid" },
          { status: 400 }
        )
      }

      data.stok = stok
    }

    if (body.harga !== undefined) {
      const harga = Number(body.harga)

      if (!Number.isFinite(harga) || harga < 0) {
        return NextResponse.json(
          { message: "Harga tidak valid" },
          { status: 400 }
        )
      }

      data.harga = harga
    }

    if (body.namaBarang !== undefined) {
      if (
        typeof body.namaBarang !== "string" ||
        !body.namaBarang.trim()
      ) {
        return NextResponse.json(
          { message: "Nama barang tidak valid" },
          { status: 400 }
        )
      }

      data.namaBarang = body.namaBarang.trim()
    }

    if (body.gambar !== undefined) {
      if (
        body.gambar !== null &&
        typeof body.gambar !== "string"
      ) {
        return NextResponse.json(
          { message: "Gambar tidak valid" },
          { status: 400 }
        )
      }

      data.gambar = body.gambar
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: "Tidak ada data yang diubah" },
        { status: 400 }
      )
    }

    const [product] = await db
      .update(barangJastip)
      .set(data)
      .where(eq(barangJastip.idBarangJastip, id))
      .returning()

    if (!product) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan" },
        { status: 404 }
      )
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error("PATCH jastip error:", error)

    return NextResponse.json(
      { message: "Gagal memperbarui produk" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession()

  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    )
  }

  try {
    const id = Number(
      new URL(request.url).searchParams.get("id")
    )

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "ID produk tidak valid" },
        { status: 400 }
      )
    }

    const [product] = await db
      .delete(barangJastip)
      .where(eq(barangJastip.idBarangJastip, id))
      .returning()

    if (!product) {
      return NextResponse.json(
        { message: "Produk tidak ditemukan" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: "Produk berhasil dihapus"
    })
  } catch (error) {
    console.error("DELETE jastip error:", error)

    return NextResponse.json(
      {
        message: "Produk tidak dapat dihapus. Periksa apakah produk sudah digunakan dalam transaksi."
      },
      { status: 409 }
    )
  }
}