import { BARANG_SEED, GROOMING_SEED } from "../lib/catalog";
import { db } from "./drizzle";
import { barangJastip, grooming, roles, voucher } from "./schema";

// Data awal untuk mengisi tabel voucher. Bukan dipakai untuk validasi:
// pengecekan kode selalu membaca tabel voucher di database.
const VOUCHER_SEED: Array<{
    kode: string;
    tipeDiskon: "persen" | "nominal";
    nilaiDiskon: number;
}> = [
    { kode: "NEKGROO10", tipeDiskon: "persen", nilaiDiskon: 10 },
    { kode: "HEMAT5000", tipeDiskon: "nominal", nilaiDiskon: 40000 },
];

const ROLE_SEED = [
    { roles: "admin", permission: "All" },
    { roles: "staff", permission: "scheduling" },
    { roles: "staff", permission: "book" },
    { roles: "staff", permission: "payment" },
] as const;

async function seedRoles() {
    const existing = await db
        .select({ roles: roles.roles, permission: roles.permission })
        .from(roles);

    const existingKeys = new Set(
        existing.map((row) => `${row.roles}:${row.permission}`),
    );

    const missing = ROLE_SEED.filter(
        (row) => !existingKeys.has(`${row.roles}:${row.permission}`),
    ).map((row) => ({
        roles: row.roles,
        permission: row.permission,
    }));

    if (missing.length > 0) {
        await db.insert(roles).values(missing);
    }
}

async function main() {
    await seedRoles();

    await db.insert(grooming).values(GROOMING_SEED).onConflictDoNothing();

    // Stok tidak ditimpa supaya seed ulang tidak mengembalikan stok yang terjual.
    await db.insert(barangJastip).values(BARANG_SEED).onConflictDoNothing();

    // Status voucher tidak ditimpa supaya voucher yang sudah terpakai tetap used.
    await db
        .insert(voucher)
        .values(
            VOUCHER_SEED.map((item) => ({
                kodeVoucher: item.kode,
                tipeDiskon: item.tipeDiskon,
                nilaiDiskon: item.nilaiDiskon,
            })),
        )
        .onConflictDoNothing();

    console.log("Seed selesai: roles, grooming, barang_jastip, voucher.");
}

main().catch((error) => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
});
