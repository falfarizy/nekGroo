"use client"

import { Search } from "lucide-react"

export default function AdminSearchInput({
  value,
  onChange,
  placeholder,
  className = "w-full sm:w-80",
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <Search
        size={18}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-xl border border-[#E9E5D9] bg-[#FAFAF8] py-3 pl-10 pr-4 text-sm text-black outline-none transition focus:border-[#78917C] focus:ring-2 focus:ring-[#78917C]/30"
      />
    </div>
  )
}
