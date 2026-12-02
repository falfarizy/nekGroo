import { and, gte, inArray, lte, sql } from "drizzle-orm";

import { MAX_SLOT_PER_DAY } from "@/app/(site)/appointment/_components/jadwal/calendar/constants";
import { db } from "@/app/db/drizzle";
import { booking } from "@/app/db/schema";
import { getClosedDates } from "@/app/lib/store-availability";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isIsoDate(value: string): boolean {
    if (!ISO_DATE_REGEX.test(value)) return false;

    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from") ?? "";
    const to = searchParams.get("to") ?? "";

    if (!isIsoDate(from) || !isIsoDate(to) || from > to) {
        return Response.json(
            { error: "Rentang tanggal tidak valid" },
            { status: 400 },
        );
    }

    const rangeDays =
        (new Date(`${to}T00:00:00Z`).getTime() -
            new Date(`${from}T00:00:00Z`).getTime()) /
        86_400_000;

    if (rangeDays > 370) {
        return Response.json(
            { error: "Rentang tanggal terlalu besar" },
            { status: 400 },
        );
    }

    try {
        const rows = await db
            .select({
                jadwal: booking.jadwal,
                booked: sql<number>`count(*)::int`,
            })
            .from(booking)
            .where(
                and(
                    inArray(booking.status, ["pending", "scheduled"]),
                    gte(booking.jadwal, from),
                    lte(booking.jadwal, to),
                ),
            )
            .groupBy(booking.jadwal);

        const bookedByDate: Record<string, number> = {};
        for (const row of rows) {
            bookedByDate[row.jadwal] = Math.min(
                Number(row.booked),
                MAX_SLOT_PER_DAY,
            );
        }

        const closedDates = await getClosedDates(from, to);

        return Response.json({
            bookedByDate,
            closedDates,
            maxSlotPerDay: MAX_SLOT_PER_DAY,
        });
    } catch (error) {
        console.error("GET /api/appointment/slots gagal:", error);
        return Response.json(
            { error: "Gagal memuat jadwal booking" },
            { status: 500 },
        );
    }
}
