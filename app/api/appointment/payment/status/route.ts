import {
    getClientPaymentStatus,
    PaymentError,
} from "@/app/lib/payment/service";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("idPembayaran") ?? "";

    if (!/^\d+$/.test(idParam)) {
        return Response.json(
            { error: "ID pembayaran tidak valid" },
            { status: 400 },
        );
    }

    try {
        const status = await getClientPaymentStatus({
            idPembayaran: Number(idParam),
            phone: searchParams.get("phone") ?? "",
        });

        return Response.json(status, {
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        if (error instanceof PaymentError) {
            return Response.json(
                { error: error.message },
                { status: error.status },
            );
        }

        console.error("GET /api/appointment/payment/status gagal:", error);
        return Response.json(
            { error: "Gagal memeriksa status pembayaran" },
            { status: 500 },
        );
    }
}
