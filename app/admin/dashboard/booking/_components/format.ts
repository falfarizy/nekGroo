export function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00.000+07:00`)

  if (Number.isNaN(parsed.getTime())) return date

  return parsed.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta"
  })
}

export function formatShortDate(date: string) {
  const parsed = new Date(`${date}T00:00:00.000+07:00`)

  if (Number.isNaN(parsed.getTime())) return date

  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta"
  })
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value)
}
