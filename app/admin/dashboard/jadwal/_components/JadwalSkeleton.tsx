export default function JadwalSkeleton() {
  return (
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded" />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="h-36 bg-white rounded-2xl border border-[#E9E5D9]"
              />
            ))}
          </div>

          <div className="h-48 bg-gray-200 rounded-3xl" />

          <div className="h-64 bg-white rounded-2xl border border-[#E9E5D9]" />
        </div>
  )
}
