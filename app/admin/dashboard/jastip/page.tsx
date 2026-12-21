"use client"

import JastipBanner from "./_components/JastipBanner"
import JastipModal from "./_components/JastipModal"
import JastipPageHeader from "./_components/JastipPageHeader"
import JastipStats from "./_components/JastipStats"
import JastipStockSummary from "./_components/JastipStockSummary"
import JastipTable from "./_components/JastipTable"
import { useJastipPage } from "./_components/useJastipPage"

export default function JastipPage() {
  const page = useJastipPage()

  return (
    <div className="space-y-8 pb-10">

      <JastipPageHeader
        loadProducts={page.loadProducts}
        fetching={page.fetching}
        openCreate={page.openCreate}
      />

      <JastipBanner />

      <JastipStats
        products={page.products}
        totalStock={page.totalStock}
        lowStock={page.lowStock}
        emptyStock={page.emptyStock}
      />

      <JastipStockSummary
        availableProducts={page.availableProducts}
        lowStock={page.lowStock}
        emptyStock={page.emptyStock}
      />

      <JastipTable
        search={page.search}
        setSearch={page.setSearch}
        fetchError={page.fetchError}
        fetching={page.fetching}
        filteredProducts={page.filteredProducts}
        pageItems={page.pageItems}
        page={page.page}
        totalPages={page.totalPages}
        setPage={page.setPage}
        openEdit={page.openEdit}
        handleDelete={page.handleDelete}
        deleteLoading={page.deleteLoading}
        openCreate={page.openCreate}
      />

      {page.modal && (
        <JastipModal
          form={page.form}
          setForm={page.setForm}
          editingId={page.editingId}
          loading={page.loading}
          error={page.error}
          closeModal={page.closeModal}
          handleSubmit={page.handleSubmit}
        />
      )}
    </div>
  )
}
