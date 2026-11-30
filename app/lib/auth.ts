
import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"

function getSecret() {
  const jwtSecret = process.env.JWT_SECRET

  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error("JWT_SECRET harus tersedia dan minimal 32 karakter")
  }

  return new TextEncoder().encode(jwtSecret)
}

const COOKIE_NAME = "nek-groo-admin"

export async function createSession(adminId: number) {
  const token = await new SignJWT({
    adminId,
    role: "admin"
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret())

  const cookieStore = await cookies()

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8
  })
}

export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(COOKIE_NAME)?.value

  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"]
    })

    if (
      typeof payload.adminId !== "number" ||
      payload.role !== "admin"
    ) {
      return null
    }

    return payload
  } catch {
    return null
  }
}

export async function destroySession() {
  const cookieStore = await cookies()

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0)
  })
}