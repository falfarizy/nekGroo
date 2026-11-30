
import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { db } from "@/app/db"
import { admins, roles } from "@/app/db/schema"
import { createSession } from "@/app/lib/auth"
import { eq } from "drizzle-orm"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { message: "Email dan password wajib diisi" },
        { status: 400 }
      )
    }

    const [admin] = await db
      .select({
        idAdmins: admins.idAdmins,
        nama: admins.nama,
        email: admins.email,
        password: admins.password,
        role: roles.roles
      })
      .from(admins)
      .innerJoin(
        roles,
        eq(admins.idRoles, roles.idRoles)
      )
      .where(
        eq(admins.email, email.trim().toLowerCase())
      )
      .limit(1)

    if (!admin) {
      return NextResponse.json(
        { message: "Email atau password salah" },
        { status: 401 }
      )
    }

    const validPassword = await bcrypt.compare(
      password,
      admin.password
    )

    if (!validPassword) {
      return NextResponse.json(
        { message: "Email atau password salah" },
        { status: 401 }
      )
    }

    await createSession(admin.idAdmins)

    return NextResponse.json(
      {
        success: true,
        message: "Login berhasil",
        redirect: "/admin/dashboard",
        admin: {
          id: admin.idAdmins,
          nama: admin.nama,
          role: admin.role
        }
      },
      { status: 200 }
    )

  } catch (error) {
    console.error("ERROR LOGIN ADMIN:", error)

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server" },
      { status: 500 }
    )
  }
}
