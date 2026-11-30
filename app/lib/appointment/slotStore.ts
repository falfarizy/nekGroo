import {
    getTodayInJakartaDate,
    getVisibleMonths,
    toLocalISO,
    type BookedByDate,
    type ClosedDates,
} from "@/app/(site)/appointment/_components/jadwal/calendar/utils";

export interface SlotState {
    data: BookedByDate | null;
    closedDates: ClosedDates;
    error: string | null;
    loading: boolean;
}

const INITIAL_STATE: SlotState = {
    data: null,
    closedDates: {},
    error: null,
    loading: false,
};

// Objek server snapshot harus stabil supaya useSyncExternalStore tidak loop.
const SERVER_STATE: SlotState = INITIAL_STATE;

let state: SlotState = INITIAL_STATE;
const listeners = new Set<() => void>();
let requestId = 0;

function emit(next: SlotState) {
    state = next;
    for (const listener of listeners) listener();
}

function getRange() {
    const today = getTodayInJakartaDate();
    const months = getVisibleMonths(today);
    const first = months[0];
    const last = months[months.length - 1];

    return {
        from: toLocalISO(new Date(first.year, first.month, 1)),
        to: toLocalISO(new Date(last.year, last.month + 1, 0)),
    };
}

function getMessage(data: unknown, fallback: string): string {
    if (
        data &&
        typeof data === "object" &&
        "error" in data &&
        typeof (data as { error?: unknown }).error === "string"
    ) {
        return (data as { error: string }).error;
    }

    return fallback;
}

export async function loadAppointmentSlots(force = false): Promise<void> {
    if (state.loading && !force) return;

    const currentRequest = ++requestId;
    emit({ ...state, loading: true, error: null });

    try {
        const { from, to } = getRange();
        const response = await fetch(
            `/api/appointment/slots?from=${from}&to=${to}`,
            { cache: "no-store" },
        );
        const data: unknown = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(
                getMessage(data, "Gagal memuat jadwal booking"),
            );
        }

        if (
            !data ||
            typeof data !== "object" ||
            !("bookedByDate" in data) ||
            typeof (data as { bookedByDate?: unknown }).bookedByDate !== "object" ||
            (data as { bookedByDate?: unknown }).bookedByDate === null ||
            !("closedDates" in data) ||
            typeof (data as { closedDates?: unknown }).closedDates !== "object" ||
            (data as { closedDates?: unknown }).closedDates === null
        ) {
            throw new Error("Respons jadwal tidak valid");
        }

        if (currentRequest !== requestId) return;

        emit({
            data: (data as { bookedByDate: BookedByDate }).bookedByDate,
            closedDates: (data as { closedDates: ClosedDates }).closedDates,
            error: null,
            loading: false,
        });
    } catch (error) {
        if (currentRequest !== requestId) return;

        emit({
            ...state,
            error:
                error instanceof Error
                    ? error.message
                    : "Gagal memuat jadwal booking",
            loading: false,
        });
    }
}

export function subscribeSlotStore(listener: () => void): () => void {
    listeners.add(listener);

    if (!state.data && !state.error && !state.loading) {
        void loadAppointmentSlots();
    }

    return () => {
        listeners.delete(listener);
    };
}

export function getSlotSnapshot(): SlotState {
    return state;
}

export function getServerSlotSnapshot(): SlotState {
    return SERVER_STATE;
}
