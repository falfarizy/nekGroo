import { Suspense } from "react"

import JadwalContent from "./_components/JadwalContent"
import JadwalSkeleton from "./_components/JadwalSkeleton"

export default function JadwalPage() {
  return (
    <Suspense fallback={<JadwalSkeleton />}>
      <JadwalContent />
    </Suspense>
  )
}
