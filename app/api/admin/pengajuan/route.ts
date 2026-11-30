import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getSession } from "@/app/lib/auth";
import {
    listPengajuanForAdmin,
    PengajuanError,
    reviewPengajuan,
} from "@/app/lib/pengajuan/service";

export async function GET() {
    const session = await getSession();

    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const pengajuan = await listPengajuanForAdmin();
        return NextResponse.json(pengajuan);
    } catch (error) {
        console.error("GET pengajuan admin error:", error);

        return NextResponse.json(
            { message: "Gagal mengambil data pengajuan" },
            { status: 500 },
        );
    }
}

export async function PATCH(request: NextRequest) {
    const session = await getSession();

    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { message: "Body harus berupa JSON" },
            { status: 400 },
        );
    }

    try {
        const result = await reviewPengajuan(body);

        revalidatePath("/cancel");
        revalidatePath("/appointment");
        revalidatePath("/admin/dashboard/booking");
        revalidatePath("/admin/dashboard/jadwal");

        return NextResponse.json({
            message:
                result.status === "disetujui"
                    ? "Pengajuan berhasil disetujui"
                    : "Pengajuan berhasil ditolak",
            pengajuan: result,
        });
    } catch (error) {
        if (error instanceof PengajuanError) {
            return NextResponse.json(
                { message: error.message },
                { status: error.status },
            );
        }

        console.error("PATCH pengajuan admin error:", error);
        return NextResponse.json(
            { message: "Gagal memproses pengajuan" },
            { status: 500 },
        );
    }
}
