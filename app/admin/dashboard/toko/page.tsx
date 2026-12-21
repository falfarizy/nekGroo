"use client"

import ActiveClosureNotice from "./_components/ActiveClosureNotice"
import TokoBanner from "./_components/TokoBanner"
import TokoHistoryTable from "./_components/TokoHistoryTable"
import TokoModal from "./_components/TokoModal"
import TokoPageHeader from "./_components/TokoPageHeader"
import TokoStats from "./_components/TokoStats"
import UpcomingClosures from "./_components/UpcomingClosures"
import { useTokoPage } from "./_components/useTokoPage"

export default function TokoPage() {
  const page = useTokoPage()

  return (
    <div className="space-y-8 pb-10">

      <TokoPageHeader
        loadClosures={page.loadClosures}
        fetching={page.fetching}
        setError={page.setError}
        setForm={page.setForm}
        setModal={page.setModal}
      />

      <TokoBanner activeClosure={page.activeClosure} />

      <TokoStats
        activeClosure={page.activeClosure}
        upcoming={page.upcoming}
        finished={page.finished}
      />

      {page.activeClosure && (
        <ActiveClosureNotice activeClosure={page.activeClosure} />
      )}

      {page.upcoming.length > 0 && (
        <UpcomingClosures upcoming={page.upcoming} now={page.now} />
      )}

      <TokoHistoryTable
        closures={page.closures}
        cancelled={page.cancelled}
        search={page.search}
        setSearch={page.setSearch}
        pageItems={page.pageItems}
        totalRows={page.totalRows}
        page={page.page}
        totalPages={page.totalPages}
        setPage={page.setPage}
        fetchError={page.fetchError}
        fetching={page.fetching}
        toggleClosure={page.toggleClosure}
        toggleLoading={page.toggleLoading}
        now={page.now}
        setError={page.setError}
        setModal={page.setModal}
      />

      {page.modal && (
        <TokoModal
          form={page.form}
          setForm={page.setForm}
          loading={page.loading}
          error={page.error}
          closeModal={page.closeModal}
          handleSubmit={page.handleSubmit}
          now={page.now}
        />
      )}
    </div>
  )
}
