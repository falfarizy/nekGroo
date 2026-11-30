import { and, asc, eq, sql } from "drizzle-orm";

import { MAX_SLOT_PER_DAY } from "@/app/appointment/_components/jadwal/calendar/constants";
import { getTxDb } from "@/app/db/transaction";
import {
    booking,
    detailBooking,
    grooming,
    kucing,
    pelanggan,
    pengajuanBooking,
} from "@/app/db/schema";
import {
    addDaysToIso,
    isBookableDate,
    todayInJakarta,
} from "@/app/lib/booking/date";

import type {
    BookingLookupResult,
    CancellationResult,
    RescheduleResult,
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

function parseIdBooking(value: unknown): number {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
        throw badRequest("ID Booking harus berupa bilangan bulat positif");
    }

    return value;
}

const GROOMING_LABEL: Record<string, string> = {
    daily: "Grooming Sehat",
    kutu: "Grooming Kutu",
    jamur: "Grooming Jamur",
    full: "Grooming Lengkap",
};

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
            currentDate: booking.jadwal,
            customerName: pelanggan.nama,
        })
        .from(booking)
        .innerJoin(pelanggan, eq(booking.idPelanggan, pelanggan.idPelanggan))
        .where(
            and(
                eq(booking.idBooking, idBooking),
                eq(pelanggan.phone, phone),
                eq(booking.status, "scheduled"),
            ),
        )
        .limit(1);

    if (!row) {
        throw notFound(
            "Booking tidak ditemukan. Periksa ID booking dan nomor telepon Anda.",
        );
    }

    const catRows = await db
        .select({ name: kucing.nama, jenis: grooming.jenis })
        .from(detailBooking)
        .innerJoin(kucing, eq(detailBooking.idKucing, kucing.idKucing))
        .innerJoin(grooming, eq(detailBooking.idGrooming, grooming.idGrooming))
        .where(eq(detailBooking.idBooking, idBooking));

    const [pending] = await db
        .select({
            jenis: pengajuanBooking.jenisPengajuan,
            tanggal: pengajuanBooking.tanggalReschedule,
        })
        .from(pengajuanBooking)
        .where(
            and(
                eq(pengajuanBooking.idBooking, idBooking),
                eq(pengajuanBooking.status, "pending"),
            ),
        )
        .orderBy(asc(pengajuanBooking.idPengajuan))
        .limit(1);

    return {
        idBooking: row.idBooking,
        customerName: row.customerName,
        phone,
        currentDate: row.currentDate,
        cats: catRows.map((cat) => ({
            name: cat.name,
            service: GROOMING_LABEL[cat.jenis] ?? cat.jenis,
        })),
        pendingRequest: pending
            ? { jenis: pending.jenis, tanggalReschedule: pending.tanggal }
            : null,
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
