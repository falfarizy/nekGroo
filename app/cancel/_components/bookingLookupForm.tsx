import { inputClass, primaryButtonClass } from "./utils"

interface BookingLookupFormProps {
    idBooking: string
    phone: string
    error: string | null
    isLookingUp: boolean
    onIdBookingChange: (value: string) => void
    onPhoneChange: (value: string) => void
    onSubmit: (event: React.FormEvent) => void
}

export default function BookingLookupForm({
    idBooking,
    phone,
    error,
    isLookingUp,
    onIdBookingChange,
    onPhoneChange,
    onSubmit,
}: BookingLookupFormProps) {
    return (
        <form
            onSubmit={onSubmit}
            className="flex flex-col gap-4 rounded-[18px] bg-white px-6 py-8"
        >
            <div className="flex flex-col gap-1">
                <label
                    htmlFor="idBooking"
                    className="font-dmsans text-[13px] font-bold text-[#233D31]"
                >
                    ID Booking
                </label>
                <input
                    id="idBooking"
                    inputMode="numeric"
                    value={idBooking}
                    onChange={(event) => onIdBookingChange(event.target.value)}
                    placeholder="Contoh: 12"
                    required
                    className={inputClass}
                />
                <p className="font-dmsans text-[11px] text-[#737A70]">
                    ID booking tertera pada halaman konfirmasi setelah
                    pemesanan.
                </p>
            </div>
            <div className="flex flex-col gap-1">
                <label
                    htmlFor="phone"
                    className="font-dmsans text-[13px] font-bold text-[#233D31]"
                >
                    Nomor telepon pemesan
                </label>
                <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => onPhoneChange(event.target.value)}
                    placeholder="Contoh: 081234567890"
                    required
                    className={inputClass}
                />
            </div>
            {error && (
                <p role="alert" className="font-dmsans text-[12px] text-red-600">
                    {error}
                </p>
            )}
            <button
                type="submit"
                disabled={isLookingUp}
                className={primaryButtonClass}
            >
                {isLookingUp ? "Mencari..." : "Cari Booking"}
            </button>
        </form>
    )
}
