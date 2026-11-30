import type { PengajuanMode } from "./utils"

interface PengajuanModeTabsProps {
    mode: PengajuanMode
    onChange: (mode: PengajuanMode) => void
}

const TABS: Array<{ value: PengajuanMode; label: string }> = [
    { value: "reschedule", label: "Ubah Jadwal" },
    { value: "cancel", label: "Batalkan Booking" },
]

export default function PengajuanModeTabs({
    mode,
    onChange,
}: PengajuanModeTabsProps) {
    return (
        <div className="grid grid-cols-2 gap-2">
            {TABS.map((tab) => (
                <button
                    key={tab.value}
                    type="button"
                    onClick={() => onChange(tab.value)}
                    className={`h-[44] rounded-[12px] font-dmsans text-[13px] font-bold ${
                        mode === tab.value
                            ? "bg-green-800 text-white"
                            : "border-2 border-green-800 text-green-800"
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    )
}
