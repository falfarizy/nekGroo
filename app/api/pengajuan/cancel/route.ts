import {
    createCancellationRequest,
    PengajuanError,
} from "@/app/lib/pengajuan/service";

export async function POST(request: Request) {
    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Body harus berupa JSON" }, { status: 400 });
    }

    try {
        const result = await createCancellationRequest(body);
        return Response.json(result, { status: 201 });
    } catch (error) {
        if (error instanceof PengajuanError) {
            return Response.json(
                { error: error.message },
                { status: error.status },
            );
        }

        console.error("POST /api/pengajuan/cancel gagal:", error);
        return Response.json(
            { error: "Gagal menyimpan pengajuan pembatalan" },
            { status: 500 },
        );
    }
}
