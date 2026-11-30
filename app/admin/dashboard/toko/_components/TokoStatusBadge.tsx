import { getClosureStatus } from "./closureStatus"
import type { Closure } from "./tokoTypes"

export default function TokoStatusBadge({
  item,
  now
}: {
  item: Closure
  now: number
}) {
  const status = getClosureStatus(item, now)

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${status.style}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status.label}
    </span>
  )
}
