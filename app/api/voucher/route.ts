import { cekVoucherDiDb } from "@/app/lib/voucher/service";
import { normalisasiKodeVoucher } from "@/app/lib/voucher/types";

const MAKSIMAL_KODE = 20;

export async function POST(request: Request) {
    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Body harus berupa JSON" }, { status: 400 });
    }

    const kode = (body as { kode?: unknown } | null)?.kode;
    if (!Array.isArray(kode) || kode.length > MAKSIMAL_KODE) {
        return Response.json(
            { error: "Daftar kode voucher tidak valid" },
            { status: 400 },
        );
    }

    const kodes: string[] = [];
    for (const item of kode) {
        if (typeof item !== "string") {
            return Response.json(
                { error: "Kode voucher harus berupa teks" },
                { status: 400 },
            );
        }

        const bersih = normalisasiKodeVoucher(item);
        if (bersih.length > 50) {
            return Response.json(
                { error: "Kode voucher maksimal 50 karakter" },
                { status: 400 },
            );
        }

        if (bersih) kodes.push(bersih);
    }

    try {
        const hasil = await cekVoucherDiDb(kodes);
        return Response.json({ hasil });
    } catch (error) {
        console.error("POST /api/voucher gagal:", error);
        return Response.json(
            { error: "Gagal mengecek voucher" },
            { status: 500 },
        );
    }
}
