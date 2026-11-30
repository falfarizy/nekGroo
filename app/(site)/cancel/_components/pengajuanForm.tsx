import { inputClass, primaryButtonClass, type PengajuanMode } from "./utils"

interface PengajuanFormProps {
    mode: PengajuanMode
    alasan: string
    error: string | null
    canSubmit: boolean
    isSubmitting: boolean
    onAlasanChange: (value: string) => void
    onSubmit: (event: React.FormEvent) => void
}

export default function PengajuanForm({
    mode,
    alasan,
    error,
    canSubmit,
    isSubmitting,
    onAlasanChange,
    onSubmit,
}: PengajuanFormProps) {
    const isCancel = mode === "cancel"

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
                <label
                    htmlFor="alasan"
                    className="font-dmsans text-[13px] font-bold text-[#233D31]"
                >
                    {isCancel ? "Alasan pembatalan" : "Alasan perubahan"}
                </label>
                <textarea
                    id="alasan"
                    value={alasan}
                    onChange={(event) => onAlasanChange(event.target.value)}
                    maxLength={255}
                    rows={3}
                    placeholder={
                        isCancel
                            ? "Ceritakan alasan Anda membatalkan booking"
                            : "Ceritakan alasan Anda mengubah jadwal"
                    }
                    required
                    className={`${inputClass} resize-none`}
                />
            </div>
            {error && (
                <p role="alert" className="font-dmsans text-[12px] text-red-600">
                    {error}
                </p>
            )}
            <button
                type="submit"
                disabled={!canSubmit}
                className={primaryButtonClass}
            >
                {isSubmitting
                    ? "Mengirim..."
                    : isCancel
                      ? "Ajukan Pembatalan"
                      : "Ajukan Ubah Jadwal"}
            </button>
        </form>
    )
}
