import {
    lookupBookingForReschedule,
    PengajuanError,
} from "@/app/lib/pengajuan/service";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("idBooking") ?? "";

    if (!/^\d+$/.test(idParam)) {
        return Response.json(
            { error: "ID Booking tidak valid" },
            { status: 400 },
        );
    }

    try {
        const booking = await lookupBookingForReschedule({
            idBooking: Number(idParam),
            phone: searchParams.get("phone") ?? "",
        });

        return Response.json(booking);
    } catch (error) {
        if (error instanceof PengajuanError) {
            return Response.json(
                { error: error.message },
                { status: error.status },
            );
        }

        console.error("GET /api/booking/lookup gagal:", error);
        return Response.json(
            { error: "Gagal mencari booking" },
            { status: 500 },
        );
    }
}
