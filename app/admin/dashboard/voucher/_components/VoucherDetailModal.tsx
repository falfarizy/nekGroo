"use client"

import { PawPrint, TicketPercent, User, X } from "lucide-react"
import { formatDiskon, formatTanggal, type AdminVoucher } from "./voucherTypes"

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-[#F1EEE6] last:border-0">
      <span className="text-sm text-[#737A70]">{label}</span>
      <span className="text-sm font-medium text-[#34483A] text-right">{value}</span>
    </div>
  )
}

export default function VoucherDetailModal({
  voucher,
  onClose,
}: {
  voucher: AdminVoucher
  onClose: () => void
}) {
  const isUsed = voucher.status === "used"

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-voucher-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EEECE5] p-6">
          <div>
            <p className="text-xs font-medium tracking-[0.15em] text-[#78917C]">RINCIAN VOUCHER</p>
            <h2 id="detail-voucher-title" className="mt-2 font-serif text-2xl text-[#214B36]">
              {voucher.kodeVoucher}
            </h2>
            <div className="mt-3">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                  isUsed
                    ? "bg-gray-100 text-gray-600 border-gray-200"
                    : "bg-green-50 text-green-700 border-green-100"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isUsed ? "bg-gray-400" : "bg-green-500"}`} />
                {isUsed ? "Sudah digunakan" : "Belum digunakan"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
            aria-label="Tutup rincian voucher"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <section className="rounded-xl border border-[#EEECE5] p-4">
            <div className="flex items-center gap-2 mb-3">
              <TicketPercent size={18} className="text-[#78917C]" />
              <h3 className="font-medium text-[#214B36]">Info Voucher</h3>
            </div>
            <Row label="Kode" value={voucher.kodeVoucher} />
            <Row label="Diskon" value={formatDiskon(voucher.tipeDiskon, voucher.nilaiDiskon)} />
            <Row label="Berlaku untuk" value="Layanan grooming saja (tidak termasuk jastip/ongkir)" />
          </section>

          <section className="rounded-xl border border-[#EEECE5] p-4">
            <div className="flex items-center gap-2 mb-3">
              <PawPrint size={18} className="text-[#78917C]" />
              <h3 className="font-medium text-[#214B36]">Detail Kucing</h3>
            </div>
            {voucher.kucing ? (
              <>
                <Row label="Nama" value={voucher.kucing.nama} />
                <Row label="Ras" value={voucher.kucing.ras || "-"} />
                <Row label="Kategori" value={voucher.kucing.kategori} />
                <Row label="Jenis Kelamin" value={voucher.kucing.jenisKelamin || "-"} />
                <Row label="Total Grooming" value={`${voucher.kucing.hitungKunjungan}x`} />
              </>
            ) : (
              <p className="text-sm text-[#737A70]">Voucher ini tidak terhubung ke kucing tertentu.</p>
            )}
          </section>

          <section className="rounded-xl border border-[#EEECE5] p-4">
            <div className="flex items-center gap-2 mb-3">
              <User size={18} className="text-[#78917C]" />
              <h3 className="font-medium text-[#214B36]">Pemilik Ter-Sering Menemani Grooming</h3>
            </div>
            {voucher.pemilikTerSering ? (
              <>
                <Row label="Nama" value={voucher.pemilikTerSering.nama} />
                <Row label="No. HP" value={voucher.pemilikTerSering.phone} />
                <Row
                  label="Keterangan"
                  value={
                    voucher.pemilikTerSering.totalGrooming > 0
                      ? `Menemani grooming ${voucher.pemilikTerSering.totalGrooming}x`
                      : "Pemilik terdaftar (belum ada riwayat grooming tercatat)"
                  }
                />
              </>
            ) : (
              <p className="text-sm text-[#737A70]">Data pemilik tidak tersedia.</p>
            )}
          </section>

          <section className="rounded-xl border border-[#EEECE5] p-4">
            <div className="flex items-center gap-2 mb-3">
              <TicketPercent size={18} className="text-[#78917C]" />
              <h3 className="font-medium text-[#214B36]">Penggunaan Voucher</h3>
            </div>
            {voucher.penggunaan ? (
              <>
                <Row label="Status" value="Sudah digunakan" />
                <Row label="Tanggal Digunakan" value={formatTanggal(voucher.penggunaan.tanggalDigunakan)} />
                <Row label="Keterangan" value={voucher.penggunaan.keterangan || "-"} />
                <Row
                  label="Dipakai Oleh"
                  value={
                    voucher.penggunaan.digunakanOleh
                      ? `${voucher.penggunaan.digunakanOleh.nama} (${voucher.penggunaan.digunakanOleh.phone})`
                      : "-"
                  }
                />
              </>
            ) : (
              <>
                <Row label="Status" value="Belum digunakan" />
                <Row label="Keterangan" value="Voucher masih bisa dipakai untuk layanan grooming." />
              </>
            )}
          </section>
        </div>

        <div className="flex justify-end border-t border-[#EEECE5] p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E9E5D9] px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
