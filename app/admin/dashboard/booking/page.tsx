"use client"

import BookingBanner from "./_components/BookingBanner"
import BookingList from "./_components/BookingList"
import BookingPageHeader from "./_components/BookingPageHeader"
import BookingStats from "./_components/BookingStats"
import CancelBookingModal from "./_components/CancelBookingModal"
import { useBookingPage } from "./_components/useBookingPage"

export default function BookingPage() {
  const page = useBookingPage()

  return (
    <div className="space-y-8 pb-10">
      <BookingPageHeader
        loadBookings={page.loadBookings}
        fetching={page.fetching}
      />

      <BookingBanner />

      <BookingStats
        bookings={page.bookings}
        activeCount={page.activeCount}
        pendingCount={page.pendingCount}
        todayCount={page.todayCount}
        cancelledCount={page.cancelledCount}
      />

      <BookingList
        search={page.search}
        setSearch={page.setSearch}
        fetchError={page.fetchError}
        verificationError={page.verificationError}
        fetching={page.fetching}
        filtered={page.filtered}
        pageItems={page.pageItems}
        page={page.page}
        totalPages={page.totalPages}
        setPage={page.setPage}
        setSelected={page.setSelected}
        setError={page.setError}
        onVerify={page.handleVerify}
        verifyingId={page.verifyingId}
      />

      {page.selected && (
        <CancelBookingModal
          selected={page.selected}
          reason={page.reason}
          setReason={page.setReason}
          loading={page.loading}
          error={page.error}
          handleCancel={page.handleCancel}
          closeModal={page.closeModal}
        />
      )}
    </div>
  )
}
