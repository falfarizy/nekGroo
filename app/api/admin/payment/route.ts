import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSession } from "@/app/lib/auth";
import { PaymentError, verifyPayment } from "@/app/lib/payment/service";

export async function PATCH(request: Request) {
    const session = await getSession();

    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ message: "Body harus berupa JSON" }, { status: 400 });
    }

    try {
        const result = await verifyPayment(body);

        revalidatePath("/admin/dashboard/booking");
        revalidatePath("/admin/dashboard/jadwal");
        revalidatePath("/admin/dashboard/jastip/pesanan");
        revalidatePath("/admin/dashboard");
        revalidatePath("/appointment");
        revalidatePath("/jastip");
        revalidatePath("/cancel");

        return NextResponse.json({
            message:
                result.statusPembayaran === "Paid"
                    ? "Pembayaran terverifikasi. Booking menjadi terjadwal."
                    : "Pembayaran ditolak. Booking dibatalkan.",
            pembayaran: result,
        });
    } catch (error) {
        if (error instanceof PaymentError) {
            return NextResponse.json(
                { message: error.message },
                { status: error.status },
            );
        }

        console.error("PATCH /api/admin/payment gagal:", error);
        return NextResponse.json(
            { message: "Gagal memverifikasi pembayaran" },
            { status: 500 },
        );
    }
}
