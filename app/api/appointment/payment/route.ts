import { revalidatePath } from "next/cache";

import { PaymentError, reportPayment } from "@/app/lib/payment/service";

export async function PATCH(request: Request) {
    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Body harus berupa JSON" }, { status: 400 });
    }

    try {
        const result = await reportPayment(body);

        revalidatePath("/admin/dashboard/booking");

        return Response.json({
            message: "Pembayaran sedang menunggu verifikasi admin",
            ...result,
        });
    } catch (error) {
        if (error instanceof PaymentError) {
            return Response.json(
                { error: error.message },
                { status: error.status },
            );
        }

        console.error("PATCH /api/appointment/payment gagal:", error);
        return Response.json(
            { error: "Gagal melaporkan pembayaran" },
            { status: 500 },
        );
    }
}
