"use client";

import { useEffect, useState } from "react";
import type { AppointmentPayload, AppointmentResult } from "@/app/lib/appointment/types";
import FormCust from "@/app/(site)/appointment/_components/formK/formCust";
import type { CustomerForm } from "@/app/(site)/appointment/_components/formK/listServices";
import BarangLayout from "@/app/(site)/appointment/_components/jastip/barangLayout";
import { buatRingkasan, DAFTAR_BARANG, type Barang } from "@/app/(site)/appointment/_components/jastip/_components/listBarang";
import ConfirmAkhir from "@/app/(site)/appointment/_components/confirmAkhir/page";
import Qris from "@/app/(site)/appointment/_components/confirmAkhir/qris";

export default function JastipPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [products, setProducts] = useState<Barang[]>(DAFTAR_BARANG);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [customer, setCustomer] = useState<CustomerForm>({ name: "", phone: "", alamat: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<AppointmentResult | null>(null);

  const ringkasan = buatRingkasan(quantities, products);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch("/api/jastip", { cache: "no-store" });
        const data: unknown = await res.json().catch(() => null);
        if (!res.ok) {
          const msg =
            data && typeof data === "object" && "message" in data && typeof (data as { message?: unknown }).message === "string"
              ? (data as { message: string }).message
              : "Gagal memuat produk jastip";
          throw new Error(msg);
        }
        if (!Array.isArray(data)) throw new Error("Data jastip tidak valid");
        const mapped: Barang[] = data
          .map((item) => {
            const row = item as Record<string, unknown>;
            const known = DAFTAR_BARANG.find((d) => d.id === String(row.kode ?? ""));
            return {
              id: String(row.kode ?? row.idBarangJastip ?? ""),
              nama: String(row.namaBarang ?? ""),
              kategori: String(row.kategori ?? known?.kategori ?? "Lainnya"),
              stok: Math.max(0, Number(row.stok ?? 0)),
              harga: Number(row.harga ?? 0),
              gambar: typeof row.gambar === "string" && row.gambar ? row.gambar : known?.gambar ?? "/images/jastip/whiskas-400g.jpeg",
            };
          })
          .filter((i) => i.id && i.nama);
        if (active && mapped.length > 0) {
          setProducts(mapped);
          setQuantities((prev) => {
            const next: Record<string, number> = {};
            for (const p of mapped) {
              const q = Math.min(p.stok, Math.max(0, prev[p.id] ?? 0));
              if (q > 0) next[p.id] = q;
            }
            return next;
          });
        }
      } catch (e) {
        if (active) setLoadError(e instanceof Error ? e.message : "Gagal memuat produk jastip");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const handleQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[id] || 0;
      const stok = products.find((p) => p.id === id)?.stok ?? 0;
      return { ...prev, [id]: Math.min(stok, Math.max(0, current + delta)) };
    });
  };

  const handleToggle = (id: string) => {
    setQuantities((prev) => {
      const current = prev[id] || 0;
      const stok = products.find((p) => p.id === id)?.stok ?? 0;
      if (stok === 0) return prev;
      return { ...prev, [id]: current > 0 ? 0 : 1 };
    });
  };

  const handleConfirm = async (payload: AppointmentPayload) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const msg =
          data && typeof data === "object" && "error" in data && typeof (data as { error?: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Gagal menyimpan pesanan jastip";
        throw new Error(msg);
      }
      const result = data as AppointmentResult;
      if (typeof result.idPembayaran !== "number" || typeof result.totalPembayaran !== "number") {
        throw new Error("Respons server tidak valid");
      }
      setConfirmation(result);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Gagal menyimpan pesanan jastip");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="bg-[#E4E5DA] min-h-screen pt-10 pb-28">
        <Qris result={confirmation} phone={customer.phone} />
      </div>
    );
  }

  return (
    <div className="bg-[#E4E5DA] min-h-screen pt-10 pb-28">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <h1 className="font-fraunces text-[34px] text-[#233D31]">Pesan Jastip</h1>
          <p className="font-dmsans text-[14px] text-[#737A70] mt-1">
            Pesan kebutuhan kucing tanpa harus booking grooming. Pembayaran menggunakan QRIS seperti biasa.
          </p>
        </div>

        <div className="flex items-center gap-2 mb-6">
          {["Pilih Produk", "Data Pemesan", "Konfirmasi"].map((label, i) => {
            const n = (i + 1) as 1 | 2 | 3;
            const active = step === n;
            const done = step > n;
            return (
              <div key={label} className="flex items-center gap-2 flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${active || done ? "bg-[#286044] text-white" : "bg-[#D8DDD2] text-[#737A70]"}`}>
                  {n}
                </div>
                <span className={`text-sm font-dmsans hidden sm:block ${active ? "text-[#233D31] font-semibold" : "text-[#737A70]"}`}>{label}</span>
                {i < 2 && <div className={`flex-1 h-px ${done ? "bg-[#286044]" : "bg-[#D8DDD2]"}`} />}
              </div>
            );
          })}
        </div>

        {step === 1 && (
          <div className="bg-white rounded-[18px] border border-[#E4E5DA] overflow-hidden">
            <BarangLayout
              items={products}
              loading={loading}
              error={loadError}
              quantities={quantities}
              onQuantityChange={handleQty}
              onToggleSelect={handleToggle}
            />
            <div className="px-6 pb-6 flex justify-end">
              <button
                onClick={() => setStep(2)}
                disabled={ringkasan.totalBarang === 0}
                className="bg-green-800 hover:bg-green-900 h-[50px] px-8 rounded-[20px] text-white font-dmsans disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Lanjut
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-5 sm:gap-6">
            <div className="bg-white rounded-[18px] border border-[#E4E5DA] px-4 py-6 sm:px-6 sm:py-8">
              <h2 className="font-fraunces text-[24px] text-[#233D31] mb-1">Data Pemesan</h2>
              <p className="font-dmsans text-[13px] text-[#737A70] mb-4">Isi data untuk konfirmasi dan verifikasi pembayaran.</p>
              <div className="w-full max-w-[550px]">
                <FormCust formData={customer} onChange={setCustomer} />
              </div>
            </div>
            <div className="flex justify-between gap-3">
              <button onClick={() => setStep(1)} className="flex-1 sm:flex-initial border-2 border-green-800 rounded-[20px] h-[50px] px-6 sm:px-8 text-green-800 hover:bg-green-800 hover:text-white font-dmsans">
                Kembali
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!customer.name.trim() || !customer.phone.trim() || !customer.alamat.trim()}
                className="flex-1 sm:flex-initial bg-green-800 hover:bg-green-900 h-[50px] px-6 sm:px-8 rounded-[20px] text-white font-dmsans disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Lanjut
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-6">
            <ConfirmAkhir
              selectedDate={null}
              customer={customer}
              cats={[]}
              jastip={ringkasan.totalBarang > 0 ? ringkasan : null}
              onConfirm={handleConfirm}
              isSubmitting={isSubmitting}
              error={submitError}
            />
            <div className="flex justify-start px-6">
              <button onClick={() => setStep(2)} className="border-2 border-green-800 rounded-[20px] h-[50px] px-8 text-green-800 hover:bg-green-800 hover:text-white font-dmsans">
                Kembali
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}