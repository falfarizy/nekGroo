import { and, desc, eq, gt, inArray, lt, ne, sql } from "drizzle-orm";

import { MAX_SLOT_PER_DAY } from "@/app/(site)/appointment/_components/jadwal/calendar/constants";
import { db } from "@/app/db";
import { getTxDb } from "@/app/db/transaction";
import {
    booking,
    detailBooking,
    grooming,
    kucing,
    pelanggan,
    pengajuanBooking,
    penutupanToko,
} from "@/app/db/schema";
import {
    addDaysToIso,
    isBookableDate,
    isValidIsoDate,
    todayInJakarta,
} from "@/app/lib/booking/date";
import { GROOMING_LABEL } from "@/app/lib/catalog";
import { getClosedDates, getClosureDates } from "@/app/lib/store-availability";
import { getLoyaltyVouchersForBookings } from "@/app/lib/voucher/loyalty";

import type {
    AdminPengajuanItem,
    BookingLookupResult,
    CancellationResult,
    LastPengajuan,
    RescheduleResult,
    ReviewPengajuanResult,
} from "./types";

export class PengajuanError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = "PengajuanError";
    }
}

function badRequest(message: string): PengajuanError {
    return new PengajuanError(400, message);
}

function conflict(message: string): PengajuanError {
    return new PengajuanError(409, message);
}

function notFound(message: string): PengajuanError {
    return new PengajuanError(404, message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
    value: unknown,
    field: string,
    options: { max: number; required?: boolean },
): string | null {
    if (value == null) {
        if (options.required) throw badRequest(`${field} wajib diisi`);
        return null;
    }

    if (typeof value !== "string") {
        throw badRequest(`${field} harus berupa teks`);
    }

    const text = value.trim();
    if (options.required && !text) throw badRequest(`${field} wajib diisi`);
    if (text.length > options.max) {
        throw badRequest(`${field} maksimal ${options.max} karakter`);
    }

    return text;
}

function parsePositiveId(value: unknown, field: string): number {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
        throw badRequest(`${field} harus berupa bilangan bulat positif`);
    }

    return value;
}

function parseIdBooking(value: unknown): number {
    return parsePositiveId(value, "ID Booking");
}

// Cari booking milik customer. Nomor telepon dipakai sebagai verifikasi
// agar ID booking yang mudah ditebak tidak membocorkan data orang lain.
export async function lookupBookingForReschedule(
    input: unknown,
): Promise<BookingLookupResult> {
    if (!isRecord(input)) throw badRequest("Data pencarian tidak valid");

    const idBooking = parseIdBooking(input.idBooking);
    const phone = readString(input.phone, "Nomor telepon", {
        required: true,
        max: 20,
    })!;

    const db = getTxDb();

    const [row] = await db
        .select({
            idBooking: booking.idBooking,
            idPembayaran: booking.idPembayaran,
            currentDate: booking.jadwal,
            bookingStatus: booking.status,
            customerName: pelanggan.nama,
        })
        .from(booking)
        .innerJoin(pelanggan, eq(booking.idPelanggan, pelanggan.idPelanggan))
        .where(
            and(
                eq(booking.idBooking, idBooking),
                eq(pelanggan.phone, phone),
            ),
        )
        .limit(1);

    if (!row) {
        throw notFound(
            "Booking tidak ditemukan. Periksa ID booking dan nomor telepon Anda.",
        );
    }

    const catRows = await db
        .select({
            idKucing: kucing.idKucing,
            name: kucing.nama,
            jenis: grooming.jenis,
            hitungKunjungan: kucing.hitungKunjungan,
        })
        .from(detailBooking)
        .innerJoin(kucing, eq(detailBooking.idKucing, kucing.idKucing))
        .innerJoin(grooming, eq(detailBooking.idGrooming, grooming.idGrooming))
        .where(eq(detailBooking.idBooking, idBooking));

    // Tampilkan voucher loyalty yang belum dipakai untuk kucing pada booking ini.
    // Voucher ini dibuat otomatis saat verifikasi admin pada kelipatan grooming ke-10.
    const loyaltyVouchers = await getLoyaltyVouchersForBookings([idBooking]);

    const pengajuanRows = await db
        .select({
            jenis: pengajuanBooking.jenisPengajuan,
            tanggal: pengajuanBooking.tanggalReschedule,
            status: pengajuanBooking.status,
        })
        .from(pengajuanBooking)
        .where(eq(pengajuanBooking.idBooking, idBooking))
        .orderBy(desc(pengajuanBooking.idPengajuan));

    const pendingRow = pengajuanRows.find((item) => item.status === "pending");
    const latestRow = pengajuanRows[0];
    const lastRequest: LastPengajuan | null =
        latestRow && latestRow.status !== "pending"
            ? {
                  jenis: latestRow.jenis,
                  status: latestRow.status,
                  tanggalReschedule: latestRow.tanggal,
              }
            : null;

    return {
        idBooking: row.idBooking,
        idPembayaran: row.idPembayaran,
        customerName: row.customerName,
        phone,
        currentDate: row.currentDate,
        bookingStatus: row.bookingStatus,
        cats: catRows.map((cat) => ({
            name: cat.name,
            service: GROOMING_LABEL[cat.jenis] ?? cat.jenis,
        })),
        pendingRequest: pendingRow
            ? {
                  jenis: pendingRow.jenis,
                  tanggalReschedule: pendingRow.tanggal,
              }
            : null,
        lastRequest,
        loyaltyVouchers,
    };
}

// Pengajuan ubah jadwal disimpan sebagai "pending": jadwal booking belum
// berubah sampai admin menyetujui, sehingga slot lama tetap terisi.
export async function createRescheduleRequest(
    input: unknown,
): Promise<RescheduleResult> {
    if (!isRecord(input)) throw badRequest("Body harus berupa objek");

    const idBooking = parseIdBooking(input.idBooking);
    const phone = readString(input.phone, "Nomor telepon", {
        required: true,
        max: 20,
    })!;
    const tanggalReschedule = readString(
        input.tanggalReschedule,
        "Tanggal jadwal baru",
        { required: true, max: 10 },
    )!;
    const alasan = readString(input.alasan, "Alasan", {
        required: true,
        max: 255,
    })!;

    if (!isBookableDate(tanggalReschedule)) {
        throw badRequest(
            `Tanggal harus YYYY-MM-DD dan paling cepat ${addDaysToIso(todayInJakarta(), 1)}`,
        );
    }

    const closedDates = await getClosedDates(tanggalReschedule, tanggalReschedule);
    if (closedDates[tanggalReschedule]) {
        throw conflict(
            `Toko tutup pada tanggal ${tanggalReschedule}: ${closedDates[tanggalReschedule]}`,
        );
    }

    try {
        return await getTxDb().transaction(async (tx) => {
            // Satu booking hanya boleh punya satu pengajuan aktif.
            await tx.execute(
                sql`select pg_advisory_xact_lock(hashtext(${'reschedule:' + idBooking}))`,
            );

            const [current] = await tx
                .select({ jadwal: booking.jadwal })
                .from(booking)
                .innerJoin(
                    pelanggan,
                    eq(booking.idPelanggan, pelanggan.idPelanggan),
                )
                .where(
                    and(
                        eq(booking.idBooking, idBooking),
                        eq(pelanggan.phone, phone),
                        eq(booking.status, "scheduled"),
                    ),
                )
                .limit(1);

            if (!current) {
                throw notFound(
                    "Booking tidak ditemukan atau nomor telepon tidak cocok.",
                );
            }

            if (current.jadwal === tanggalReschedule) {
                throw badRequest(
                    "Pilih tanggal yang berbeda dari jadwal saat ini.",
                );
            }

            const [pending] = await tx
                .select({ idPengajuan: pengajuanBooking.idPengajuan })
                .from(pengajuanBooking)
                .where(
                    and(
                        eq(pengajuanBooking.idBooking, idBooking),
                        eq(pengajuanBooking.status, "pending"),
                    ),
                )
                .limit(1);

            if (pending) {
                throw conflict(
                    "Masih ada pengajuan yang menunggu persetujuan.",
                );
            }

            const [slotRow] = await tx
                .select({ booked: sql<number>`count(*)::int` })
                .from(booking)
                .where(
                    and(
                        eq(booking.jadwal, tanggalReschedule),
                        eq(booking.status, "scheduled"),
                    ),
                );

            if (Number(slotRow?.booked ?? 0) >= MAX_SLOT_PER_DAY) {
                throw conflict(
                    `Slot untuk tanggal ${tanggalReschedule} sudah penuh.`,
                );
            }

            const [created] = await tx
                .insert(pengajuanBooking)
                .values({
                    idBooking,
                    jenisPengajuan: "reschedule",
                    tanggalReschedule,
                    alasan,
                    status: "pending",
                })
                .returning({
                    idPengajuan: pengajuanBooking.idPengajuan,
                    status: pengajuanBooking.status,
                });

            if (!created) {
                throw new PengajuanError(500, "Gagal menyimpan pengajuan");
            }

            return {
                idPengajuan: created.idPengajuan,
                status: "pending" as const,
                jenisPengajuan: "reschedule" as const,
                tanggalReschedule,
            };
        });
    } catch (error) {
        if (error instanceof PengajuanError) throw error;

        console.error("Gagal membuat pengajuan ubah jadwal:", error);
        throw new PengajuanError(500, "Gagal menyimpan pengajuan ubah jadwal");
    }
}

// Pembatalan juga berupa pengajuan pending: booking baru berubah menjadi
// "canceled" setelah admin menyetujui, bukan saat pengajuan dibuat.
export async function createCancellationRequest(
    input: unknown,
): Promise<CancellationResult> {
    if (!isRecord(input)) throw badRequest("Body harus berupa objek");

    const idBooking = parseIdBooking(input.idBooking);
    const phone = readString(input.phone, "Nomor telepon", {
        required: true,
        max: 20,
    })!;
    const alasan = readString(input.alasan, "Alasan", {
        required: true,
        max: 255,
    })!;

    try {
        return await getTxDb().transaction(async (tx) => {
            // Kunci yang sama dengan ubah jadwal: satu booking hanya boleh
            // punya satu pengajuan aktif, termasuk race condition.
            await tx.execute(
                sql`select pg_advisory_xact_lock(hashtext(${'reschedule:' + idBooking}))`,
            );

            const [current] = await tx
                .select({ idBooking: booking.idBooking })
                .from(booking)
                .innerJoin(
                    pelanggan,
                    eq(booking.idPelanggan, pelanggan.idPelanggan),
                )
                .where(
                    and(
                        eq(booking.idBooking, idBooking),
                        eq(pelanggan.phone, phone),
                        eq(booking.status, "scheduled"),
                    ),
                )
                .limit(1);

            if (!current) {
                throw notFound(
                    "Booking tidak ditemukan atau nomor telepon tidak cocok.",
                );
            }

            const [pending] = await tx
                .select({ idPengajuan: pengajuanBooking.idPengajuan })
                .from(pengajuanBooking)
                .where(
                    and(
                        eq(pengajuanBooking.idBooking, idBooking),
                        eq(pengajuanBooking.status, "pending"),
                    ),
                )
                .limit(1);

            if (pending) {
                throw conflict(
                    "Masih ada pengajuan yang menunggu persetujuan.",
                );
            }

            const [created] = await tx
                .insert(pengajuanBooking)
                .values({
                    idBooking,
                    jenisPengajuan: "pembatalan",
                    alasan,
                    status: "pending",
                })
                .returning({ idPengajuan: pengajuanBooking.idPengajuan });

            if (!created) {
                throw new PengajuanError(500, "Gagal menyimpan pengajuan");
            }

            return {
                idPengajuan: created.idPengajuan,
                status: "pending" as const,
                jenisPengajuan: "pembatalan" as const,
            };
        });
    } catch (error) {
        if (error instanceof PengajuanError) throw error;

        console.error("Gagal membuat pengajuan pembatalan:", error);
        throw new PengajuanError(500, "Gagal menyimpan pengajuan pembatalan");
    }
}

// ---------------------------------------------------------------------------
// Persetujuan admin
// ---------------------------------------------------------------------------

export async function listPengajuanForAdmin(): Promise<AdminPengajuanItem[]> {
    const rows = await db
        .select({
            idPengajuan: pengajuanBooking.idPengajuan,
            idBooking: pengajuanBooking.idBooking,
            jenis: pengajuanBooking.jenisPengajuan,
            tanggalReschedule: pengajuanBooking.tanggalReschedule,
            alasan: pengajuanBooking.alasan,
            status: pengajuanBooking.status,
            jadwalSaatIni: booking.jadwal,
            bookingStatus: booking.status,
            customerName: pelanggan.nama,
            phone: pelanggan.phone,
        })
        .from(pengajuanBooking)
        .innerJoin(booking, eq(pengajuanBooking.idBooking, booking.idBooking))
        .innerJoin(pelanggan, eq(booking.idPelanggan, pelanggan.idPelanggan))
        .orderBy(desc(pengajuanBooking.idPengajuan));

    if (rows.length === 0) return [];

    const catRows = await db
        .select({
            idBooking: detailBooking.idBooking,
            name: kucing.nama,
            jenis: grooming.jenis,
        })
        .from(detailBooking)
        .innerJoin(kucing, eq(detailBooking.idKucing, kucing.idKucing))
        .innerJoin(grooming, eq(detailBooking.idGrooming, grooming.idGrooming))
        .where(
            inArray(
                detailBooking.idBooking,
                [...new Set(rows.map((row) => row.idBooking))],
            ),
        );

    const catsByBooking = new Map<
        number,
        Array<{ name: string; service: string }>
    >();
    for (const cat of catRows) {
        const cats = catsByBooking.get(cat.idBooking) ?? [];
        cats.push({
            name: cat.name,
            service: GROOMING_LABEL[cat.jenis] ?? cat.jenis,
        });
        catsByBooking.set(cat.idBooking, cats);
    }

    return rows.map((row) => ({
        ...row,
        cats: catsByBooking.get(row.idBooking) ?? [],
    }));
}

function getDbErrorCode(error: unknown, depth = 0): string | undefined {
    if (!error || typeof error !== "object" || depth > 3) return undefined;

    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;

    for (const key of ["cause", "sourceError"] as const) {
        const nested: unknown = (error as Record<string, unknown>)[key];
        if (nested && nested !== error) {
            const found = getDbErrorCode(nested, depth + 1);
            if (found) return found;
        }
    }

    return undefined;
}

function isDbConflict(error: unknown): boolean {
    const code = getDbErrorCode(error);
    return code !== undefined && ["23505", "23514", "23503", "40P01"].includes(code);
}

// Penyetujuan memakai kunci advisory yang sama dengan pembuatan pengajuan.
// Untuk reschedule, kunci tanggal tujuan juga diambil supaya alokasi slot
// tidak bertabrakan dengan appointment yang dibuat bersamaan.
export async function reviewPengajuan(
    input: unknown,
): Promise<ReviewPengajuanResult> {
    if (!isRecord(input)) throw badRequest("Body harus berupa objek");

    const idPengajuan = parsePositiveId(input.idPengajuan, "ID Pengajuan");
    const status = input.status;

    if (status !== "disetujui" && status !== "ditolak") {
        throw badRequest("Status pengajuan harus disetujui atau ditolak");
    }

    try {
        return await getTxDb().transaction(async (tx) => {
            const [initial] = await tx
                .select({ idBooking: pengajuanBooking.idBooking })
                .from(pengajuanBooking)
                .where(eq(pengajuanBooking.idPengajuan, idPengajuan))
                .limit(1);

            if (!initial) {
                throw notFound("Pengajuan tidak ditemukan.");
            }

            await tx.execute(
                sql`select pg_advisory_xact_lock(hashtext(${'reschedule:' + initial.idBooking}))`,
            );

            const [requestRow] = await tx
                .select()
                .from(pengajuanBooking)
                .where(eq(pengajuanBooking.idPengajuan, idPengajuan))
                .limit(1);

            if (!requestRow) {
                throw notFound("Pengajuan tidak ditemukan.");
            }

            if (requestRow.status !== "pending") {
                throw conflict("Pengajuan sudah diproses. Muat ulang halaman.");
            }

            const [currentBooking] = await tx
                .select()
                .from(booking)
                .where(eq(booking.idBooking, requestRow.idBooking))
                .limit(1);

            if (!currentBooking) {
                throw notFound("Booking terkait tidak ditemukan.");
            }

            let jadwal = currentBooking.jadwal;
            let bookingStatus: "pending" | "scheduled" | "canceled" = currentBooking.status;

            if (status === "disetujui") {
                if (currentBooking.status !== "scheduled") {
                    throw conflict("Booking sudah dibatalkan sehingga tidak dapat diproses.");
                }

                if (requestRow.jenisPengajuan === "reschedule") {
                    const tanggal = requestRow.tanggalReschedule;

                    if (!tanggal || !isValidIsoDate(tanggal)) {
                        throw badRequest("Tanggal pada pengajuan tidak valid.");
                    }
                    if (tanggal < todayInJakarta()) {
                        throw conflict(
                            `Tanggal pengajuan (${tanggal}) sudah berlalu. Tolak pengajuan ini.`,
                        );
                    }
                    if (tanggal === currentBooking.jadwal) {
                        throw conflict("Jadwal tujuan sama dengan jadwal saat ini.");
                    }

                    const start = new Date(`${tanggal}T00:00:00.000+07:00`);
                    const end = new Date(`${tanggal}T23:59:59.999+07:00`);
                    const closures = await tx
                        .select({
                            mulai: penutupanToko.mulai,
                            selesai: penutupanToko.selesai,
                            alasan: penutupanToko.alasan,
                        })
                        .from(penutupanToko)
                        .where(
                            and(
                                eq(penutupanToko.aktif, true),
                                lt(penutupanToko.mulai, end),
                                gt(penutupanToko.selesai, start),
                            ),
                        );

                    const closedDates: Record<string, string> = {};
                    for (const closure of closures) {
                        for (const date of getClosureDates(
                            closure.mulai,
                            closure.selesai,
                        )) {
                            if (!closedDates[date]) {
                                closedDates[date] = closure.alasan;
                            }
                        }
                    }

                    if (closedDates[tanggal]) {
                        throw conflict(
                            `Toko tutup pada tanggal ${tanggal}: ${closedDates[tanggal]}`,
                        );
                    }

                    await tx.execute(
                        sql`select pg_advisory_xact_lock(hashtext(${'appointment:' + tanggal}))`,
                    );

                    const usedRows = await tx
                        .select({ slot: booking.slot })
                        .from(booking)
                        .where(
                            and(
                                eq(booking.jadwal, tanggal),
                                eq(booking.status, "scheduled"),
                                ne(booking.idBooking, currentBooking.idBooking),
                            ),
                        );

                    const usedSlots = new Set(usedRows.map((row) => row.slot));
                    let availableSlot: number | null = null;
                    for (let slot = 1; slot <= MAX_SLOT_PER_DAY; slot += 1) {
                        if (!usedSlots.has(slot)) {
                            availableSlot = slot;
                            break;
                        }
                    }

                    if (availableSlot === null) {
                        throw conflict(
                            `Slot untuk tanggal ${tanggal} sudah penuh.`,
                        );
                    }

                    await tx
                        .update(booking)
                        .set({
                            jadwal: tanggal,
                            slot: availableSlot,
                            isReschedule: true,
                            alasanReschedule: requestRow.alasan,
                        })
                        .where(eq(booking.idBooking, currentBooking.idBooking));

                    jadwal = tanggal;
                } else {
                    await tx
                        .update(booking)
                        .set({ status: "canceled" })
                        .where(eq(booking.idBooking, currentBooking.idBooking));

                    bookingStatus = "canceled";
                }
            }

            await tx
                .update(pengajuanBooking)
                .set({ status })
                .where(eq(pengajuanBooking.idPengajuan, idPengajuan));

            return {
                idPengajuan,
                idBooking: requestRow.idBooking,
                status,
                jadwal,
                bookingStatus,
            };
        });
    } catch (error) {
        if (error instanceof PengajuanError) throw error;

        if (isDbConflict(error)) {
            throw conflict(
                "Jadwal sudah berubah atau penuh. Muat ulang halaman dan coba lagi.",
            );
        }

        console.error("Gagal memproses pengajuan admin:", error);
        throw new PengajuanError(500, "Gagal memproses pengajuan");
    }
}
