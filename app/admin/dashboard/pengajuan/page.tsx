"use client"

import PengajuanBanner from "./_components/PengajuanBanner"
import PengajuanModal from "./_components/PengajuanModal"
import PengajuanPageHeader from "./_components/PengajuanPageHeader"
import PengajuanStats from "./_components/PengajuanStats"
import PengajuanTable from "./_components/PengajuanTable"
import { usePengajuanPage } from "./_components/usePengajuanPage"

export default function PengajuanPage() {
  const page = usePengajuanPage()

  return (
    <div className="space-y-8 pb-10">
      <PengajuanPageHeader
        loadItems={page.loadItems}
        fetching={page.fetching}
      />

      <PengajuanBanner />

      <PengajuanStats counts={page.counts} items={page.items} />

      <PengajuanTable
        filter={page.filter}
        setFilter={page.setFilter}
        search={page.search}
        setSearch={page.setSearch}
        counts={page.counts}
        fetchError={page.fetchError}
        success={page.success}
        fetching={page.fetching}
        filtered={page.filtered}
        pageItems={page.pageItems}
        page={page.page}
        totalPages={page.totalPages}
        setPage={page.setPage}
        openReview={page.openReview}
      />

      {page.selected && page.action && (
        <PengajuanModal
          selected={page.selected}
          action={page.action}
          processing={page.processing}
          error={page.error}
          closeModal={page.closeModal}
          handleReview={page.handleReview}
        />
      )}
    </div>
  )
}
