import { and, asc, eq, gte, inArray, or, sql } from "drizzle-orm";

import { getTxDb } from "@/app/db/transaction";
import {
    barangJastip,
    booking,
    detailBooking,
    detailJastip,
    detailVoucher,
    grooming,
    jastip,
    kucing,
    pelanggan,
    pembayaran,
    voucher,
} from "@/app/db/schema";
import {
    addDaysToIso,
    isValidIsoDate,
    todayInJakarta,
} from "@/app/lib/booking/date";
import {
    mapServiceIdToGrooming,
    type GroomingJenis,
    type KategoriKucing,
} from "@/app/lib/catalog";
import { getClosedDates } from "@/app/lib/store-availability";

import type {
    AppointmentCatPayload,
    AppointmentJastipItemPayload,
    AppointmentJastipPayload,
    AppointmentPayload,
    AppointmentResult,
} from "./types";

const MAX_SLOT_PER_DAY = 6;

export class AppointmentError extends Error {
    constructor(
        public readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = "AppointmentError";
    }
}

function badRequest(message: string): AppointmentError {
    return new AppointmentError(400, message);
}

function conflict(message: string): AppointmentError {
    return new AppointmentError(409, message);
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

function parseKategoriUmur(raw: string): KategoriKucing {
    const value = raw.trim().toLowerCase();

    if (value === "kitten") return "kitten";
    if (value === "adult") return "adult";

    throw badRequest("Umur kucing harus Kitten atau Adult");
}

function parseCustomer(value: unknown): AppointmentPayload["customer"] {
    if (!isRecord(value)) throw badRequest("Data pelanggan tidak valid");

    const name = readString(value.name, "Nama pelanggan", {
        required: true,
        max: 150,
    })!;
    const phone = readString(value.phone, "Nomor telepon", {
        required: true,
        max: 20,
    })!;
    const alamat = readString(value.alamat, "Alamat", {
        required: true,
        max: 1000,
    })!;

    return { name, phone, alamat };
}

function parseCat(value: unknown): AppointmentCatPayload {
    if (!isRecord(value)) throw badRequest("Data kucing tidak valid");

    const name = readString(value.name, "Nama kucing", {
        required: true,
        max: 100,
    })!;
    const ras = readString(value.ras, "Ras kucing", {
        required: true,
        max: 100,
    })!;
    const age = readString(value.age, "Umur kucing", {
        required: true,
        max: 20,
    })!;
    const gender = readString(value.gender, "Jenis kelamin kucing", {
        required: true,
        max: 20,
    })!;
    const selectedServiceId = readString(value.selectedServiceId, "Layanan", {
        required: true,
        max: 50,
    })!;

    parseKategoriUmur(age);
    if (!mapServiceIdToGrooming(selectedServiceId)) {
        throw badRequest(`Layanan ${selectedServiceId} tidak dikenal`);
    }

    return { name, ras, age, gender, selectedServiceId };
}

function parseJastip(value: unknown): AppointmentJastipPayload | null {
    if (value == null) return null;
    if (!isRecord(value)) throw badRequest("Data jastip tidak valid");
    if (!Array.isArray(value.pesanan)) {
        throw badRequest("Rincian jastip tidak valid");
    }

    const pesanan = value.pesanan.map((raw): AppointmentJastipItemPayload => {
        if (!isRecord(raw)) throw badRequest("Rincian jastip tidak valid");

        const id = readString(raw.id, "Kode barang jastip", {
            required: true,
            max: 50,
        })!;

        if (
            typeof raw.jumlah !== "number" ||
            !Number.isInteger(raw.jumlah) ||
            raw.jumlah <= 0
        ) {
            throw badRequest(`Jumlah barang ${id} harus berupa bilangan bulat positif`);
        }

        return { id, jumlah: raw.jumlah };
    });

    return { pesanan };
}

function parseVouchers(value: unknown): string[] {
    if (value == null) return [];
    if (!Array.isArray(value)) throw badRequest("Daftar voucher tidak valid");

    const codes = value.map((raw) => {
        const code = readString(raw, "Kode voucher", {
            required: false,
            max: 50,
        });
        return code ? code.toUpperCase() : null;
    });

    return [...new Set(codes.filter((code): code is string => Boolean(code)))];
}

function parseDate(value: unknown, required = true): string | null {
    const date = readString(value, "Tanggal booking", {
        required,
        max: 10,
    });

    if (!date) return null;

    if (!isValidIsoDate(date)) {
        throw badRequest("Format tanggal booking harus YYYY-MM-DD");
    }

    // Booking paling cepat H-1 (besok) sesuai waktu Indonesia.
    const earliest = addDaysToIso(todayInJakarta(), 1);
    if (date < earliest) {
        throw badRequest(`Booking paling cepat untuk tanggal ${earliest}`);
    }

    return date;
}

export function parseAppointmentPayload(input: unknown): AppointmentPayload {
    if (!isRecord(input)) throw badRequest("Body harus berupa objek");

    const catsValue = Array.isArray(input.cats) ? input.cats : [];
    const jastip = parseJastip(input.jastip);
    const hasJastip = (jastip?.pesanan.length ?? 0) > 0;
    const hasCats = catsValue.length > 0;

    if (!hasCats && !hasJastip) {
        throw badRequest("Pilih minimal satu layanan grooming atau produk jastip");
    }
    if (catsValue.length > MAX_SLOT_PER_DAY) {
        throw badRequest(`Maksimal ${MAX_SLOT_PER_DAY} kucing per appointment`);
    }

    const date = parseDate(input.date, hasCats);

    return {
        customer: parseCustomer(input.customer),
        cats: catsValue.map(parseCat),
        date,
        jastip,
        vouchers: parseVouchers(input.vouchers),
    };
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

function isConflictDbError(error: unknown): boolean {
    const code = getErrorCode(error);
    return code === "23505" || code === "23514" || code === "23503" || code === "40P01";
}

function mergeJastipItems(
    items: AppointmentJastipItemPayload[],
): AppointmentJastipItemPayload[] {
    const merged = new Map<string, number>();

    for (const item of items) {
        merged.set(item.id, (merged.get(item.id) ?? 0) + item.jumlah);
    }

    return [...merged].map(([id, jumlah]) => ({ id, jumlah }));
}

export async function createAppointment(input: unknown): Promise<AppointmentResult> {
    const payload = parseAppointmentPayload(input);
    const hasCats = payload.cats.length > 0;
    const bookingDate = payload.date;

    if (hasCats && bookingDate) {
        const closedDates = await getClosedDates(bookingDate, bookingDate);
        if (closedDates[bookingDate]) {
            throw conflict(
                `Toko tutup pada tanggal ${bookingDate}: ${closedDates[bookingDate]}`,
            );
        }
    }

    try {
        return await getTxDb().transaction(async (tx) => {
            const slots: number[] = [];
            const catPrices: Array<{
                idGrooming: number;
                harga: number;
                kategoriUmur: "Kitten" | "Adult";
            }> = [];

            if (hasCats && bookingDate) {
                await tx.execute(
                    sql`select pg_advisory_xact_lock(hashtext(${`appointment:${bookingDate}`}))`,
                );

                const bookedRows = await tx
                    .select({ slot: booking.slot })
                    .from(booking)
                    .where(
                        and(
                            eq(booking.jadwal, bookingDate),
                            inArray(booking.status, ["pending", "scheduled"]),
                        ),
                    );

                const usedSlots = new Set(bookedRows.map((row) => row.slot));
                for (let slot = 1; slot <= MAX_SLOT_PER_DAY; slot += 1) {
                    if (!usedSlots.has(slot)) slots.push(slot);
                }

                if (slots.length < payload.cats.length) {
                    throw conflict(`Slot untuk tanggal ${bookingDate} sudah penuh`);
                }

                const serviceKeys = new Map<
                    string,
                    { jenis: GroomingJenis; kategori: KategoriKucing }
                >();

                for (const cat of payload.cats) {
                    const jenis = mapServiceIdToGrooming(cat.selectedServiceId)!;
                    const kategori = parseKategoriUmur(cat.age);
                    serviceKeys.set(`${jenis}:${kategori}`, { jenis, kategori });
                }

                const groomingConditions = [...serviceKeys.values()].map((key) =>
                    and(
                        eq(grooming.jenis, key.jenis),
                        eq(grooming.kategori, key.kategori),
                    ),
                );

                const groomingRows = groomingConditions.length > 0
                    ? await tx.select().from(grooming).where(or(...groomingConditions))
                    : [];

                const groomingByKey = new Map<string, { idGrooming: number; harga: number }>(
                    groomingRows.map((row) => [
                        `${row.jenis}:${row.kategori}`,
                        { idGrooming: row.idGrooming, harga: row.harga },
                    ]),
                );

                for (const cat of payload.cats) {
                    const jenis = mapServiceIdToGrooming(cat.selectedServiceId)!;
                    const kategori = parseKategoriUmur(cat.age);
                    const key = `${jenis}:${kategori}`;
                    const row = groomingByKey.get(key);

                    if (!row) {
                        throw new AppointmentError(
                            500,
                            `Harga grooming ${key} belum tersedia. Jalankan pnpm db:seed terlebih dahulu.`,
                        );
                    }

                    catPrices.push({
                        ...row,
                        kategoriUmur: kategori === "kitten" ? "Kitten" : "Adult",
                    });
                }
            }

            const groomingTotal = catPrices.reduce((total, cat) => total + cat.harga, 0);

            const [customerRow] = await tx
                .insert(pelanggan)
                .values({
                    nama: payload.customer.name,
                    phone: payload.customer.phone,
                    alamat: payload.customer.alamat,
                    email: null,
                })
                .onConflictDoUpdate({
                    target: pelanggan.phone,
                    set: {
                        nama: payload.customer.name,
                        alamat: payload.customer.alamat,
                    },
                })
                .returning({ idPelanggan: pelanggan.idPelanggan });

            if (!customerRow) {
                throw new AppointmentError(500, "Gagal menyimpan data pelanggan");
            }

            // Loyalty dihitung per idKucing. Kucing dengan nama sama milik nomor
            // telepon yang sama harus memakai id yang sama agar hitungKunjungan
            // akumulatif lintas booking (termasuk duplikat dalam satu booking).
            const insertedCatIds: number[] = [];
            for (const cat of payload.cats) {
                const [existingCat] = await tx
                    .select({ idKucing: kucing.idKucing })
                    .from(kucing)
                    .where(
                        and(
                            eq(kucing.idPelanggan, customerRow.idPelanggan),
                            sql`lower(trim(${kucing.nama})) = lower(trim(${cat.name}))`,
                        ),
                    )
                    .limit(1);

                if (existingCat) {
                    insertedCatIds.push(existingCat.idKucing);
                    continue;
                }

                const [catRow] = await tx
                    .insert(kucing)
                    .values({
                        nama: cat.name,
                        ras: cat.ras,
                        kategori: parseKategoriUmur(cat.age),
                        jenisKelamin: cat.gender,
                        idPelanggan: customerRow.idPelanggan,
                    })
                    .returning({ idKucing: kucing.idKucing });

                if (!catRow) {
                    throw new AppointmentError(500, "Gagal menyimpan data kucing");
                }

                insertedCatIds.push(catRow.idKucing);
            }

            const idBookings: number[] = [];
            for (let index = 0; index < payload.cats.length; index += 1) {
                const [bookingRow] = await tx
                    .insert(booking)
                    .values({
                        idPelanggan: customerRow.idPelanggan,
                        jadwal: bookingDate!,
                        slot: slots[index],
                        status: "pending",
                    })
                    .returning({ idBooking: booking.idBooking });

                if (!bookingRow) {
                    throw new AppointmentError(500, "Gagal menyimpan booking");
                }

                idBookings.push(bookingRow.idBooking);

                await tx.insert(detailBooking).values({
                    idBooking: bookingRow.idBooking,
                    idGrooming: catPrices[index].idGrooming,
                    idKucing: insertedCatIds[index],
                    kategoriUmur: catPrices[index].kategoriUmur,
                    hargaLayanan: catPrices[index].harga,
                });
            }

            let idJastip: number | null = null;
            let jastipTotal = 0;
            const jastipItems = mergeJastipItems(payload.jastip?.pesanan ?? []);

            if (jastipItems.length > 0) {
                const barangRows = await tx
                    .select()
                    .from(barangJastip)
                    .where(
                        inArray(
                            barangJastip.kode,
                            jastipItems.map((item) => item.id),
                        ),
                    );

                const barangByCode = new Map(
                    barangRows.map((row) => [row.kode, row]),
                );
                const detailValues: Array<{
                    idBarangJastip: number;
                    jumlah: number;
                    subtotal: number;
                }> = [];

                for (const item of jastipItems) {
                    const barang = barangByCode.get(item.id);

                    if (!barang) {
                        throw badRequest(`Barang jastip ${item.id} tidak ditemukan`);
                    }

                    const updated = await tx
                        .update(barangJastip)
                        .set({
                            stok: sql`${barangJastip.stok} - ${item.jumlah}`,
                        })
                        .where(
                            and(
                                eq(barangJastip.idBarangJastip, barang.idBarangJastip),
                                gte(barangJastip.stok, item.jumlah),
                            ),
                        )
                        .returning({ idBarangJastip: barangJastip.idBarangJastip });

                    if (updated.length === 0) {
                        throw conflict(`Stok ${barang.namaBarang} tidak cukup`);
                    }

                    const subtotal = barang.harga * item.jumlah;
                    jastipTotal += subtotal;
                    detailValues.push({
                        idBarangJastip: barang.idBarangJastip,
                        jumlah: item.jumlah,
                        subtotal,
                    });
                }

                const [jastipRow] = await tx
                    .insert(jastip)
                    .values({
                        idPelanggan: customerRow.idPelanggan,
                        totalHarga: jastipTotal,
                    })
                    .returning({ idJastip: jastip.idJastip });

                if (!jastipRow) {
                    throw new AppointmentError(500, "Gagal menyimpan jastip");
                }

                idJastip = jastipRow.idJastip;
                await tx.insert(detailJastip).values(
                    detailValues.map((detail) => ({
                        ...detail,
                        idJastip: jastipRow.idJastip,
                    })),
                );
            }

            const subtotal = groomingTotal + jastipTotal;
            let totalDiskon = 0;

            if (payload.vouchers.length > 0) {
                if (groomingTotal <= 0) {
                    throw badRequest("Voucher hanya dapat digunakan untuk layanan grooming");
                }

                const voucherRows = await tx
                    .select()
                    .from(voucher)
                    .where(inArray(voucher.kodeVoucher, payload.vouchers))
                    .orderBy(asc(voucher.kodeVoucher))
                    .for("update");

                const voucherByCode = new Map(
                    voucherRows.map((row) => [row.kodeVoucher, row]),
                );

                const applied: Array<{ idVoucher: number; kode: string; nominal: number }> = [];

                for (const code of payload.vouchers) {
                    const row = voucherByCode.get(code);

                    if (!row) {
                        throw badRequest(`Voucher ${code} tidak valid`);
                    }
                    if (row.status !== "unused") {
                        throw conflict(`Voucher ${code} sudah digunakan`);
                    }

                    // Diskon voucher hanya berlaku untuk biaya grooming (bukan jastip/ongkir).
                    const nominal =
                        row.tipeDiskon === "persen"
                            ? Math.floor((groomingTotal * row.nilaiDiskon) / 100)
                            : row.nilaiDiskon;

                    applied.push({
                        idVoucher: row.idVoucher,
                        kode: row.kodeVoucher,
                        nominal: Math.max(0, nominal),
                    });
                }

                totalDiskon = Math.min(
                    applied.reduce((total, item) => total + item.nominal, 0),
                    groomingTotal,
                );

                for (const item of applied) {
                    await tx
                        .update(voucher)
                        .set({
                            status: "used",
                            idKucing: insertedCatIds[0],
                        })
                        .where(eq(voucher.idVoucher, item.idVoucher));
                }

                await tx.insert(detailVoucher).values(
                    applied.map((item) => ({
                        idVoucher: item.idVoucher,
                        idPelanggan: customerRow.idPelanggan,
                        tanggalDigunakan: new Date(),
                        keterangan: `${item.kode} - potongan ${item.nominal}`,
                    })),
                );
            }

            // Ongkir hanya dikenakan bila ada booking grooming.
            const ongkir = hasCats ? 5000 : 0;
            const totalPembayaran = subtotal - totalDiskon + ongkir;

            const [paymentRow] = await tx
                .insert(pembayaran)
                .values({
                    idBooking: idBookings[0] ?? null,
                    idJastip,
                    totalHarga: subtotal,
                    jumlahDiskon: totalDiskon,
                    hargaSetelahDiskon: totalPembayaran,
                    metodePembayaran: "QRIS",
                    status: "unpaid",
                })
                .returning({
                    idPembayaran: pembayaran.idPembayaran,
                });

            if (!paymentRow) {
                throw new AppointmentError(500, "Gagal menyimpan pembayaran");
            }

            if (idBookings.length > 0) {
                await tx
                    .update(booking)
                    .set({ idPembayaran: paymentRow.idPembayaran })
                    .where(inArray(booking.idBooking, idBookings));
            }

            return {
                idBooking: idBookings[0] ?? null,
                idPembayaran: paymentRow.idPembayaran,
                totalPembayaran,
            };
        });
    } catch (error) {
        if (error instanceof AppointmentError) throw error;

        if (isConflictDbError(error)) {
            throw conflict(
                "Jadwal, stok, atau voucher sudah tidak tersedia. Silakan coba lagi.",
            );
        }

        console.error("Gagal membuat appointment:", error);
        throw new AppointmentError(500, "Gagal menyimpan appointment");
    }
}
