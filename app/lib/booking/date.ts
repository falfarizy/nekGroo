// Aturan tanggal yang dipakai bersama oleh pembuatan appointment dan
// pengajuan ubah jadwal, supaya validasi client dan server tetap selaras.

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
    if (!ISO_DATE_REGEX.test(value)) return false;

    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    return (
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day
    );
}

// Tanggal hari ini mengikuti Asia/Jakarta agar sama dengan batas kalender di client.
export function todayInJakarta(): string {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const part = (type: string) =>
        parts.find((item) => item.type === type)?.value ?? "";

    return `${part("year")}-${part("month")}-${part("day")}`;
}

export function addDaysToIso(value: string, days: number): string {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

// Booking paling cepat H-1 (besok) sesuai waktu Indonesia.
export function isBookableDate(value: string): boolean {
    return isValidIsoDate(value) && value >= addDaysToIso(todayInJakarta(), 1);
}
