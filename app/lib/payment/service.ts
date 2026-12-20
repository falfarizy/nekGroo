import { and, eq, inArray, notInArray, or, sql } from "drizzle-orm";

import { getTxDb } from "@/app/db/transaction";
import { booking, detailBooking, jastip, kucing, pelanggan, pembayaran, voucher } from "@/app/db/schema";
import type { LoyaltyVoucherNotice } from "@/app/lib/pengajuan/types";
import { getLoyaltyVouchersForBookings } from "@/app/lib/voucher/loyalty";

export class PaymentError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = "PaymentError";
    }
}

function badRequest(message: string): PaymentError {
    return new PaymentError(400, message);
}

function conflict(message: string): PaymentError {
    return new PaymentError(409, message);
}

function notFound(message: string): PaymentError {
    return new PaymentError(404, message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePositiveId(value: unknown, field: string): number {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
        throw badRequest(`${field} harus berupa bilangan bulat positif`);
    }

    return value;
}

function readPhone(value: unknown): string {
    if (typeof value !== "string" || !value.trim()) {
        throw badRequest("Nomor telepon wajib diisi");
    }
    if (value.trim().length > 20) {
        throw badRequest("Nomor telepon maksimal 20 karakter");
    }

    return value.trim();
}

function getErrorCode(error: unknown, depth = 0): string | undefined {
    if (!error || typeof error !== "object" || depth > 3) return undefined;

    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;

    for (const key of ["cause", "sourceError"] as const) {
        const nested: unknown = (error as Record<string, unknown>)[key];
        if (nested && nested !== error) {
            const found = getErrorCode(nested, depth + 1);
            if (found) return found;
        }
    }

    return undefined;
}

function isDbConflict(error: unknown): boolean {
    const code = getErrorCode(error);
    return code === "23505" || code === "23514" || code === "23503" || code === "40P01";
}

// Client melaporkan sudah membayar lewat QRIS. Status booking tetap pending
// sampai admin memverifikasi pembayaran ini.
export async function reportPayment(input: unknown): Promise<{ idPembayaran: number; status: "waiting_verification" }> {
    if (!isRecord(input)) throw badRequest("Body harus berupa objek");

    const idPembayaran = parsePositiveId(input.idPembayaran, "ID pembayaran");
    const phone = readPhone(input.phone);

    try {
        return await getTxDb().transaction(async (tx) => {
            await tx.execute(
                sql`select pg_advisory_xact_lock(hashtext(${'payment:' + idPembayaran}))`,
            );

            const [paymentRow] = await tx
                .select({
                    statusPembayaran: pembayaran.status,
                    idBooking: pembayaran.idBooking,
                    idJastip: pembayaran.idJastip,
                })
                .from(pembayaran)
                .where(eq(pembayaran.idPembayaran, idPembayaran))
                .limit(1);

            if (!paymentRow) {
                throw notFound("Pembayaran tidak ditemukan.");
            }

            // Cari pemilik via booking atau jastip.
            let ownerPhone: string | null = null;
            let hasPendingBooking = false;

            if (paymentRow.idBooking) {
                const [b] = await tx
                    .select({ phone: pelanggan.phone, status: booking.status })
                    .from(booking)
                    .innerJoin(pelanggan, eq(booking.idPelanggan, pelanggan.idPelanggan))
                    .where(eq(booking.idBooking, paymentRow.idBooking))
                    .limit(1);
                ownerPhone = b?.phone ?? null;
                hasPendingBooking = b?.status === "pending";
            }

            if (!ownerPhone && paymentRow.idJastip) {
                const [j] = await tx
                    .select({ phone: pelanggan.phone })
                    .from(jastip)
                    .innerJoin(pelanggan, eq(jastip.idPelanggan, pelanggan.idPelanggan))
                    .where(eq(jastip.idJastip, paymentRow.idJastip))
                    .limit(1);
                ownerPhone = j?.phone ?? null;
            }

            if (!ownerPhone || ownerPhone !== phone) {
                throw notFound("Pembayaran tidak ditemukan. Periksa ID pembayaran dan nomor telepon Anda.");
            }

            if (paymentRow.idBooking && !hasPendingBooking) {
                // Cek semua booking terkait pembayaran
                const bookings = await tx
                    .select({ status: booking.status })
                    .from(booking)
                    .where(eq(booking.idPembayaran, idPembayaran));
                const anyPending = bookings.some((b) => b.status === "pending");
                if (!anyPending) {
                    throw conflict("Booking ini sudah diproses sehingga pembayarannya tidak dapat dilaporkan.");
                }
            }

            if (paymentRow.statusPembayaran === "waiting_verification") {
                return { idPembayaran, status: "waiting_verification" as const };
            }

            if (paymentRow.statusPembayaran !== "unpaid") {
                throw conflict("Status pembayaran tidak memungkinkan pelaporan ulang.");
            }

            await tx
                .update(pembayaran)
                .set({
                    status: "waiting_verification",
                    waktuPembayaran: new Date(),
                })
                .where(eq(pembayaran.idPembayaran, idPembayaran));

            return { idPembayaran, status: "waiting_verification" as const };
        });
    } catch (error) {
        if (error instanceof PaymentError) throw error;

        if (isDbConflict(error)) {
            throw conflict("Pembayaran berubah saat diproses. Muat ulang halaman dan coba lagi.");
        }

        console.error("Gagal melaporkan pembayaran:", error);
        throw new PaymentError(500, "Gagal melaporkan pembayaran");
    }
}

// Status pembayaran yang dipakai halaman user untuk mendeteksi verifikasi
// admin secara realtime (tanpa refresh). Nomor telepon tetap diverifikasi agar
// ID pembayaran yang mudah ditebak tidak membocorkan data orang lain.
export interface ClientPaymentStatus {
    idPembayaran: number;
    statusPembayaran: "unpaid" | "waiting_verification" | "Paid" | "rejected";
    statusBooking: "pending" | "scheduled" | "canceled" | null;
    loyaltyVouchers: LoyaltyVoucherNotice[];
}

export async function getClientPaymentStatus(
    input: unknown,
): Promise<ClientPaymentStatus> {
    if (!isRecord(input)) throw badRequest("Data pencarian tidak valid");

    const idPembayaran = parsePositiveId(input.idPembayaran, "ID pembayaran");
    const phone = readPhone(input.phone);
    const db = getTxDb();

    const [payRow] = await db
        .select({
            statusPembayaran: pembayaran.status,
            idBooking: pembayaran.idBooking,
            idJastip: pembayaran.idJastip,
        })
        .from(pembayaran)
        .where(eq(pembayaran.idPembayaran, idPembayaran))
        .limit(1);

    if (!payRow) throw notFound("Pembayaran tidak ditemukan.");

    const bookings = await db
        .select({
            idBooking: booking.idBooking,
            status: booking.status,
        })
        .from(booking)
        .where(
            or(
                eq(booking.idPembayaran, idPembayaran),
                payRow.idBooking
                    ? eq(booking.idBooking, payRow.idBooking)
                    : sql`false`,
            ),
        );

    let ownerPhone: string | null = null;
    if (bookings.length > 0) {
        const [b] = await db
            .select({ phone: pelanggan.phone })
            .from(booking)
            .innerJoin(pelanggan, eq(booking.idPelanggan, pelanggan.idPelanggan))
            .where(
                inArray(
                    booking.idBooking,
                    bookings.map((item) => item.idBooking),
                ),
            )
            .limit(1);
        ownerPhone = b?.phone ?? null;
    }

    if (!ownerPhone && payRow.idJastip) {
        const [j] = await db
            .select({ phone: pelanggan.phone })
            .from(jastip)
            .innerJoin(pelanggan, eq(jastip.idPelanggan, pelanggan.idPelanggan))
            .where(eq(jastip.idJastip, payRow.idJastip))
            .limit(1);
        ownerPhone = j?.phone ?? null;
    }

    if (!ownerPhone || ownerPhone !== phone) {
        throw notFound("Pembayaran tidak ditemukan. Periksa ID pembayaran dan nomor telepon Anda.");
    }

    const loyaltyVouchers =
        payRow.statusPembayaran === "Paid"
            ? await getLoyaltyVouchersForBookings(
                  bookings.map((item) => item.idBooking),
              )
            : [];

    return {
        idPembayaran,
        statusPembayaran: payRow.statusPembayaran as ClientPaymentStatus["statusPembayaran"],
        statusBooking: (bookings[0]?.status ?? null) as ClientPaymentStatus["statusBooking"],
        loyaltyVouchers,
    };
}

// Verifikasi admin: booking baru menjadi "scheduled" setelah pembayaran
// dinyatakan Paid. Penolakan mengembalikan slot yang dipesan.
export async function verifyPayment(input: unknown): Promise<{
    idPembayaran: number;
    idBooking: number;
    statusPembayaran: "Paid" | "rejected";
    statusBooking: "scheduled" | "canceled";
}> {
    if (!isRecord(input)) throw badRequest("Body harus berupa objek");

    const idPembayaran = parsePositiveId(input.idPembayaran, "ID pembayaran");
    const action = input.action;

    if (action !== "approve" && action !== "reject") {
        throw badRequest("Aksi harus approve atau reject");
    }

    try {
        return await getTxDb().transaction(async (tx) => {
            await tx.execute(
                sql`select pg_advisory_xact_lock(hashtext(${'payment:' + idPembayaran}))`,
            );

            const [payRow] = await tx
                .select({
                    statusPembayaran: pembayaran.status,
                    idBooking: pembayaran.idBooking,
                })
                .from(pembayaran)
                .where(eq(pembayaran.idPembayaran, idPembayaran))
                .limit(1);

            if (!payRow) {
                throw notFound("Pembayaran tidak ditemukan.");
            }

            if (payRow.statusPembayaran !== "waiting_verification") {
                throw conflict("Pembayaran sudah diverifikasi atau belum dilaporkan client.");
            }

            const bookings = await tx
                .select()
                .from(booking)
                .where(
                    or(
                        eq(booking.idPembayaran, idPembayaran),
                        payRow.idBooking ? eq(booking.idBooking, payRow.idBooking) : sql`false`,
                    ),
                );

            // Jastip-only payment: no bookings to schedule/cancel.
            if (bookings.length === 0) {
                const newStatus = action === "approve" ? "Paid" : "rejected";
                await tx
                    .update(pembayaran)
                    .set({ status: newStatus })
                    .where(eq(pembayaran.idPembayaran, idPembayaran));

                return {
                    idPembayaran,
                    idBooking: 0,
                    statusPembayaran: newStatus as "Paid" | "rejected",
                    statusBooking: (action === "approve" ? "scheduled" : "canceled") as "scheduled" | "canceled",
                };
            }

            if (bookings.some((item) => item.status !== "pending")) {
                throw conflict("Sebagian booking sudah diproses sehingga tidak dapat diverifikasi ulang.");
            }

            const idBookings = bookings.map((item) => item.idBooking);
            const jadwal = bookings[0].jadwal;
            const slots = [...new Set(bookings.map((item) => item.slot))];

            if (action === "approve") {
                await tx.execute(
                    sql`select pg_advisory_xact_lock(hashtext(${'appointment:' + jadwal}))`,
                );

                // Cek konflik per slot, bukan per hari. Satu appointment bisa punya
                // beberapa booking (satu per kucing) pada slot berbeda di hari sama.
                const [occupied] = await tx
                    .select({ idBooking: booking.idBooking, slot: booking.slot })
                    .from(booking)
                    .where(
                        and(
                            eq(booking.jadwal, jadwal),
                            inArray(booking.slot, slots),
                            inArray(booking.status, ["pending", "scheduled"]),
                            notInArray(booking.idBooking, idBookings),
                        ),
                    )
                    .limit(1);

                if (occupied) {
                    throw conflict(
                        `Slot ${occupied.slot} pada tanggal tersebut sudah tidak tersedia. Muat ulang halaman dan coba lagi.`,
                    );
                }

                await tx
                    .update(booking)
                    .set({ status: "scheduled" })
                    .where(inArray(booking.idBooking, idBookings));

                await tx
                    .update(pembayaran)
                    .set({ status: "Paid" })
                    .where(eq(pembayaran.idPembayaran, idPembayaran));

                // Hitung kunjungan grooming per kucing; setiap kelipatan 10 dapat voucher otomatis.
                const detailRows = await tx
                    .select({ idKucing: detailBooking.idKucing })
                    .from(detailBooking)
                    .where(inArray(detailBooking.idBooking, idBookings));

                const catIds = [...new Set(detailRows.map((row) => row.idKucing))];
                for (const idKucing of catIds) {
                    const [updatedCat] = await tx
                        .update(kucing)
                        .set({ hitungKunjungan: sql`coalesce(${kucing.hitungKunjungan}, 0) + 1` })
                        .where(eq(kucing.idKucing, idKucing))
                        .returning({ hitungKunjungan: kucing.hitungKunjungan });

                    const count = Number(updatedCat?.hitungKunjungan ?? 0);
                    if (count > 0 && count % 10 === 0) {
                        const kodeVoucher = `LOYAL${count}-KUCING${idKucing}`;
                        const [existingVoucher] = await tx
                            .select({ idVoucher: voucher.idVoucher })
                            .from(voucher)
                            .where(eq(voucher.kodeVoucher, kodeVoucher))
                            .limit(1);

                        if (!existingVoucher) {
                            await tx.insert(voucher).values({
                                idKucing,
                                kodeVoucher,
                                status: "unused",
                                tipeDiskon: "persen",
                                nilaiDiskon: 100,
                            });
                        }
                    }
                }

                return {
                    idPembayaran,
                    idBooking: idBookings[0],
                    statusPembayaran: "Paid" as const,
                    statusBooking: "scheduled" as const,
                };
            }

            await tx
                .update(booking)
                .set({ status: "canceled" })
                .where(inArray(booking.idBooking, idBookings));

            await tx
                .update(pembayaran)
                .set({ status: "rejected" })
                .where(eq(pembayaran.idPembayaran, idPembayaran));

            return {
                idPembayaran,
                idBooking: idBookings[0],
                statusPembayaran: "rejected" as const,
                statusBooking: "canceled" as const,
            };
        });
    } catch (error) {
        if (error instanceof PaymentError) throw error;

        if (isDbConflict(error)) {
            throw conflict("Status booking berubah saat diverifikasi. Muat ulang halaman dan coba lagi.");
        }

        console.error("Gagal memverifikasi pembayaran:", error);
        throw new PaymentError(500, "Gagal memverifikasi pembayaran");
    }
}
