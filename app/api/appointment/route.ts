import {
    AppointmentError,
    createAppointment,
} from "@/app/lib/appointment/service";

export async function POST(request: Request) {
    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return Response.json({ error: "Body harus berupa JSON" }, { status: 400 });
    }

    try {
        const result = await createAppointment(body);
        return Response.json(result, { status: 201 });
    } catch (error) {
        if (error instanceof AppointmentError) {
            return Response.json(
                { error: error.message },
                { status: error.status },
            );
        }

        console.error("POST /api/appointment gagal:", error);
        return Response.json(
            { error: "Gagal menyimpan appointment" },
            { status: 500 },
        );
    }
}
