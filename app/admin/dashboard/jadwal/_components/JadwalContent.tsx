import ClosureNotice from "./ClosureNotice"
import { getJadwalData } from "./getJadwalData"
import JadwalBanner from "./JadwalBanner"
import JadwalHeader from "./JadwalHeader"
import JadwalStats from "./JadwalStats"
import JadwalTableClient from "./JadwalTableClient"

export default async function JadwalContent() {
  const { today, bookings, bookingData, todayBookings, upcomingBookings, closedDates, closureData } =
    await getJadwalData()

  return (
    <div className="space-y-8">
      <JadwalHeader today={today} />

      <JadwalStats
        bookings={bookings}
        todayBookings={todayBookings}
        upcomingBookings={upcomingBookings}
      />

      {closureData.length > 0 && <ClosureNotice closureData={closureData} />}

      <JadwalBanner todayBookings={todayBookings} />

      <JadwalTableClient
        bookings={bookings}
        bookingData={bookingData}
        closedDates={closedDates}
        today={today}
      />
    </div>
  )
}
