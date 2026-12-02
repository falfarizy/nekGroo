"use client"
import { useEffect, useSyncExternalStore, useState } from "react"
import type { AppointmentPayload, AppointmentResult } from "@/app/lib/appointment/types"
import {
    getServerSlotSnapshot,
    getSlotSnapshot,
    loadAppointmentSlots,
    subscribeSlotStore,
} from "@/app/lib/appointment/slotStore"
import Form from "./_components/formK/formKucing"
import CardsLayout from "./_components/cardLayout"
import Step from "./_components/step"
import { SERVICES, CatForm, CustomerForm } from "./_components/formK/listServices"
import FormCust from "./_components/formK/formCust"
import Schedule from "./_components/jadwal/schedule"
import { formatLongDate, getAvailableSlots } from "./_components/jadwal/calendar/utils"
import BarangLayout from "./_components/jastip/barangLayout"
import ConfirmAkhir from "./_components/confirmAkhir/page"
import Qris from "./_components/confirmAkhir/qris"
import { buatRingkasan, DAFTAR_BARANG, type Barang } from "./_components/jastip/_components/listBarang"

// Kurangi jumlah layanan dari urutan terakhir jika tanggal baru punya lebih sedikit slot.
function clampQuantities(quantities: Record<string, number>, max: number): Record<string, number> {
    let sisa = max
    const result: Record<string, number> = {}

    for (const [id, qty] of Object.entries(quantities)) {
        const next = Math.min(Math.max(0, qty), sisa)
        result[id] = next
        sisa -= next
    }

    return result
}

export default function Appointment() {
    // Page navigation
    const [page, setPage] = useState<number>(1)
    //Jumlah layanan yang dipilih 
    const [quantity, setQuantity] = useState<Record<string, number>>({}) 
    //jumlah form tergantung jumlah layanan
    const [formList, setFormList] = useState<CatForm[]>([]) 
    //persetujuan syarat sebelum kirim data
    const [isAgreed, setIsAgreed] = useState(false)
    // Jadwal
    const [selectedDate, setSelectedDate] = useState<string | null>(null)
    // Submit akhir ke API appointment
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [confirmation, setConfirmation] = useState<AppointmentResult | null>(null)
    // Jadwal dari DB, bukan data mock.
    const slotState = useSyncExternalStore(
        subscribeSlotStore,
        getSlotSnapshot,
        getServerSlotSnapshot,
    )
    const bookedByDate = slotState.data
    const closedDates = slotState.closedDates
    const slotError = slotState.error

    // Kuota layanan mengikuti sisa slot pada tanggal yang dipilih
    const availableSlots =
        selectedDate && bookedByDate
            ? getAvailableSlots(selectedDate, bookedByDate, closedDates)
            : 0
    const totalSelected = Object.values(quantity).reduce((acc, q) => acc + q, 0)
    const remainingSlots = Math.max(0, availableSlots - totalSelected)

    useEffect(() => {
        window.scrollTo({top:0, behavior:"smooth"})
    },[page])

    // Ganti tanggal: sesuaikan lagi jumlah layanan jika slotnya lebih sedikit
    const handleDateChange = (date:string) => {
        setSelectedDate(date)
        setQuantity((prev) =>
            bookedByDate
                ? clampQuantities(prev, getAvailableSlots(date, bookedByDate, closedDates))
                : {},
        )
    }

    // handler jumlah layanan (+ -)
    const handleQuantityChange = (id:string, nilaiPerubahan:number) => {
        setQuantity((prev) => {
            const current = prev[id] || 0
            const next = Math.max(0, current + nilaiPerubahan)

            if (nilaiPerubahan > 0) {
                const total = Object.values(prev).reduce((acc, q) => acc + q, 0)
                if (total >= availableSlots) return prev
            }

            return {...prev, [id]:next}
        })
    }
    
    //jika card dipilih quantity = 1 : 0
    const handleToggleSelect = (id:string) => {
        setQuantity((prev) => {
            const current =  prev[id] || 0
            if (current > 0) return {...prev, [id]:0}

            const total = Object.values(prev).reduce((acc, q) => acc + q, 0)
            if (total >= availableSlots) return prev

            return {
                ...prev,
                [id]: 1
            }
        })
    }

    // tampilkan form sesuai jumlah layanan dipilih
    const handleNextToPageTwo = () => {
        if (totalSelected === 0 || totalSelected > availableSlots) {
            return
        }

        const initialForms: CatForm[] = Array.from({length:totalSelected}, () => ({
            name: "",
            ras: "",
            age: "",
            gender: "",
            selectedServiceId: ""
        }))

        setFormList(initialForms)
        setPage(3)
    }

    const handleFormChange = (index:number, updatedData: CatForm) => {
        setFormList((prev) => 
            prev.map((item, idx) => (idx === index?updatedData:item))
        )
    }

    // Filter card terpilih
    const selectedServiceList = SERVICES.filter((item) => (quantity[item.id] || 0) > 0)

    // cek satu form sudah terisi lengkap
    const isFormComplete = (form: CatForm) =>
        form.name.trim() !== "" &&
        form.ras.trim() !== "" &&
        form.age !== "" &&
        form.gender !== "" &&
        form.selectedServiceId !== ""

    // semua form harus terisi dulu sebelum bisa kirim data
    const isAllFormsComplete = formList.length > 0 && formList.every(isFormComplete)


    const [catFormData, setCatFormData] = useState<CatForm[]>()

    // Form submit
    const handleFinalSubmit = (e:React.FormEvent) => {
        e.preventDefault()
        const incompleteFormIndex = formList.findIndex((f) => !isFormComplete(f))
        if (incompleteFormIndex !== -1) {
            return;
        }

        if (!isAgreed) {
            return;
        }

        setCatFormData(formList)
        setPage(4)

    }

    // Customer
    const [customer, setCustomer] = useState<CustomerForm>({
        name: "",
        phone: "",
        alamat: "",
    })
    const handleCustomerChange = (data: CustomerForm) => setCustomer(data)

    const isFormCustomerCompleted = customer.name.trim() !== "" && customer.phone !== "" && customer.alamat.trim() !== ""

    // Jasa titip
    const [jastipProducts, setJastipProducts] = useState<Barang[]>(DAFTAR_BARANG)
    const [jastipLoading, setJastipLoading] = useState(true)
    const [jastipError, setJastipError] = useState<string | null>(null)
    const [jastipQuantities, setJastipQuantities] = useState<Record<string, number>>({})
    const ringkasanJastip = buatRingkasan(jastipQuantities, jastipProducts)

    useEffect(() => {
        let active = true

        async function loadJastip() {
            setJastipLoading(true)
            setJastipError(null)

            try {
                const response = await fetch("/api/jastip", { cache: "no-store" })
                const data: unknown = await response.json().catch(() => null)

                if (!response.ok) {
                    const message =
                        data && typeof data === "object" && "message" in data &&
                        typeof (data as { message?: unknown }).message === "string"
                            ? (data as { message: string }).message
                            : "Gagal memuat produk jastip"
                    throw new Error(message)
                }

                if (!Array.isArray(data)) throw new Error("Data jastip tidak valid")

                const mapped: Barang[] = data.map((item) => {
                    const row = item as Record<string, unknown>
                    const gambar = typeof row.gambar === "string" && row.gambar.trim()
                        ? row.gambar
                        : "/images/jastip/whiskas-400g.jpeg"

                    return {
                        id: String(row.kode ?? row.idBarangJastip ?? ""),
                        nama: String(row.namaBarang ?? ""),
                        kategori: "Lainnya",
                        stok: Math.max(0, Number(row.stok ?? 0)),
                        harga: Number(row.harga ?? 0),
                        gambar,
                    }
                }).filter((item) => item.id && item.nama)

                // Terapkan kategori berdasarkan kode produk yang dikenal.
                const withCategory = mapped.map((item) => {
                    const known = DAFTAR_BARANG.find((d) => d.id === item.id)
                    return known ? { ...item, kategori: known.kategori } : item
                })

                if (active && withCategory.length > 0) {
                    setJastipProducts(withCategory)
                    setJastipQuantities((prev) => {
                        const next: Record<string, number> = {}
                        for (const product of withCategory) {
                            const qty = Math.min(product.stok, Math.max(0, prev[product.id] ?? 0))
                            if (qty > 0) next[product.id] = qty
                        }
                        return next
                    })
                }
            } catch (err) {
                if (active) {
                    setJastipError(err instanceof Error ? err.message : "Gagal memuat produk jastip")
                }
            } finally {
                if (active) setJastipLoading(false)
            }
        }

        void loadJastip()
        return () => { active = false }
    }, [])

    const handleJastipQuantityChange = (id:string, delta:number) => {
        setJastipQuantities((prev) => {
            const current = prev[id] || 0
            const stok = jastipProducts.find((barang) => barang.id === id)?.stok ?? 0
            const next = Math.min(stok, Math.max(0, current + delta))
            return {...prev, [id]:next}
        })
    }

    const handleJastipToggle = (id:string) => {
        setJastipQuantities((prev) => {
            const current = prev[id] || 0
            const stok = jastipProducts.find((barang) => barang.id === id)?.stok ?? 0
            if (stok === 0) return prev
            return {...prev, [id]: current > 0 ? 0 : 1}
        })
    }

    const handleConfirmFinal = async (payload: AppointmentPayload) => {
        setIsSubmitting(true)
        setSubmitError(null)

        try {
            const response = await fetch("/api/appointment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            const data: unknown = await response.json().catch(() => null)

            if (!response.ok) {
                const message =
                    data && typeof data === "object" && "error" in data &&
                    typeof (data as { error?: unknown }).error === "string"
                        ? (data as { error: string }).error
                        : "Gagal menyimpan appointment"
                throw new Error(message)
            }

            const result = data as AppointmentResult
            if (
                (result.idBooking !== null && typeof result.idBooking !== "number") ||
                typeof result.idPembayaran !== "number" ||
                typeof result.totalPembayaran !== "number"
            ) {
                throw new Error("Respons server tidak valid")
            }

            setConfirmation(result)
            void loadAppointmentSlots(true)
        } catch (error) {
            setSubmitError(
                error instanceof Error ? error.message : "Gagal menyimpan appointment",
            )
        } finally {
            setIsSubmitting(false)
        }
    }


    return (
        <div className="bg-[#E4E5DA]">
            <Step 
                page = {page}
            />

            {/* Pilih Jadwal */}
            {page == 1 &&
            (
                <div className="h-fit px-6 py-8 bg-[#E4E5DA] flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-black font-fraunces text-[30px] text-center">Pilih Jadwal</h1>
                        <p className="font-dmsans text-[14px] text-[#737A70] text-center leading-6">
                            Pilih tanggal kedatangan si meong. Tanggal yang sudah penuh tidak dapat dipilih.
                        </p>
                    </div>
                    <div className="flex justify-center">
                        <Schedule
                            value={selectedDate}
                            bookedByDate={bookedByDate}
                            closedDates={closedDates}
                            error={slotError}
                            onRetry={() => { void loadAppointmentSlots(true) }}
                            onChange={handleDateChange}
                        />
                    </div>

                    <div className="flex w-full lg:justify-end">
                        <button
                            onClick={() => {setPage(2) }}
                            disabled={!selectedDate || !bookedByDate}
                            className="bg-green-800 hover:bg-green-900 h-[50] lg:w-[350] w-full rounded-[20px] disabled:bg-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-400"
                        >
                            Lanjut
                        </button>
                    </div>
                </div>
            )}

            {/* Pilih Card */}
            {page===2 &&
            (
                <div className="h-fit px-6 py-8 bg-[#E4E5DA] flex flex-col gap-6">
                    <div className="flex flex-col gap-4 mb-4">
                        <h1 className="font-fraunces text-[#233D31] text-[32px] leading-10">Perawatan yang pas untuk si meong.</h1>
                        <p className="font-dmsans text-[14px] text-[#737A70] leading-6">Pilih paket grooming untuk si meong. Setiap sesi ditangani dengan sabar oleh groomer khusus kucing.</p>
                        <p className="font-dmsans text-[13px] text-[#233D31]">
                            {selectedDate
                                ? `Slot ${formatLongDate(selectedDate)}: ${totalSelected}/${availableSlots} dipilih. ${
                                    remainingSlots > 0
                                        ? `Sisa ${remainingSlots} slot.`
                                        : "Semua slot sudah terpakai."
                                }`
                                : "Pilih tanggal terlebih dahulu."}
                        </p>
                    </div>
                    <CardsLayout
                        quantities={quantity}
                        canAdd={remainingSlots > 0}
                        onQuantityChange={handleQuantityChange}
                        onToggleSelect={handleToggleSelect}
                    />
                    <div className="flex justify-between lg:justify-end gap-2">
                        <button
                            onClick={() => setPage(1)}
                            className="border-2 border-green-800 rounded-[20px] h-[50] hover:bg-green-800 text-green-800 hover:text-gray-400 w-1/2 lg:w-[200]"
                        >
                            Kembali
                        </button>
                        <button
                            onClick={handleNextToPageTwo}
                            disabled={selectedServiceList.length === 0}
                            className="bg-green-800 rounded-[20px] h-[50] hover:bg-green-900 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-400 w-1/2 lg:w-[200]"
                        >
                            Lanjut
                        </button>
                    </div>
                </div>
            )}

            {/* Isi Form Kucing */}
            {page==3 &&
            (
                <div className="h-fit px-6 py-8 bg-[#E4E5DA] flex flex-col gap-6">
                    <h1 className="text-black font-fraunces text-[30px] text-center">Tentang Si Meong</h1>
                    <form onSubmit={handleFinalSubmit} className="flex flex-col gap-6">
                        <div className="w-full grid mx-auto gap-6 md:grid-cols-2 lg:grid-cols-4">
                            {formList.map((formData, index) => {
                                // Sebuah layanan boleh dipakai beberapa form,
                                // sebanyak jumlah (quantity) yang dipilih di halaman 1.
                                const availableOptionsForThisForm = selectedServiceList.filter((s) => {
                                    const usedByOthers = formList.filter(
                                        (f, idx) => idx !== index && f.selectedServiceId === s.id
                                    ).length
                                    const quota = quantity[s.id] || 0
                                    return usedByOthers < quota || s.id === formData.selectedServiceId
                                })
                                

                                return (
                                    <Form
                                        key={index}
                                        formIndex={index}
                                        formData={formData}
                                        availableOption={availableOptionsForThisForm}
                                        onChange={handleFormChange}
                                    />
                                );
                            })}
                        </div>
                        <label htmlFor="agree" className="text-gray-800 text-[11px] flex items-start gap-2">
                            <input type="checkbox" id="agree" checked={isAgreed} onChange={(e) => setIsAgreed(e.target.checked)} className="mt-0.5" required/>Saya memastikan bahwa kucing sedang tidak dalam kondisi hamil, tidak sedang sakit, dan tidak galak
                        </label>
                        <div className="flex justify-between lg:justify-end gap-2">
                            <button
                            onClick={() => setPage(2)}
                            className="border-2 border-green-800 rounded-[20px] h-[50] hover:bg-green-800 text-green-800 hover:text-gray-400 w-1/2 lg:w-[200]"
                            >
                            Kembali
                            </button>
                            <button
                                type="submit"
                                disabled={!isAllFormsComplete || !isAgreed}
                                className="bg-green-800 hover:bg-green-900 h-[50] rounded-[20px] disabled:bg-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-400 w-1/2 lg:w-[200]"
                            >
                                Lanjut
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Isi data customer */}
            {page == 4 &&
            (
                <div className="flex flex-col px-6 py-8 gap-4">
                    <h1 className="font-fraunces text-[30px] text-black text-center">Tentang Customer</h1>
                    <form action=""
                        className="flex justify-center w-full">
                        <FormCust
                            formData={customer}
                            onChange={handleCustomerChange}
                        />
                    </form>
                    <div className="flex justify-between lg:justify-end gap-2">
                        <button
                            onClick={() => setPage(3)}
                            className="border-2 border-green-800 rounded-[20px] h-[50] hover:bg-green-800 text-green-800 hover:text-gray-400 w-1/2 lg:w-[200]"
                        >
                            Kembali
                        </button>
                        <button
                            onClick={() => setPage(5)}
                            disabled={!isFormCustomerCompleted}
                            className="bg-green-800 rounded-[20px] h-[50] hover:bg-green-900 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:hover:bg-gray-400 w-1/2 lg:w-[200]"
                        >
                            Lanjut
                        </button>
                    </div>
                </div>
            )}

            {/* Jasa titip */}
            {page === 5 && (
                <>
                    <BarangLayout
                        items={jastipProducts}
                        loading={jastipLoading}
                        error={jastipError}
                        quantities={jastipQuantities}
                        onQuantityChange={handleJastipQuantityChange}
                        onToggleSelect={handleJastipToggle}
                    />
                    <div className="flex justify-between lg:justify-end gap-2 px-6 pb-8">
                        <button
                        onClick={() => setPage(4)}
                        className="border-2 border-green-800 rounded-[20px] h-[50] hover:bg-green-800 text-green-800 hover:text-gray-400 w-1/2 lg:w-[200]"
                        >
                        Kembali
                        </button>
                        <button
                            onClick={() => setPage(6)}
                            className="bg-green-800 rounded-[20px] h-[50] hover:bg-green-900 w-1/2 lg:w-[200]"
                        >
                            Lanjut
                        </button>
                    </div>
                </>
            )}

            {/* Konfirmasi akhir / QRIS */}
            {page === 6 && (
                confirmation ? (
                    <Qris
                        result={confirmation}
                        phone={customer.phone}
                        onBack={() => {
                            setConfirmation(null)
                            setSubmitError(null)
                        }}
                    />
                ) : (
                    <>
                        <ConfirmAkhir
                            selectedDate={selectedDate}
                            customer={customer}
                            cats={catFormData ?? formList}
                            jastip={ringkasanJastip}
                            onConfirm={handleConfirmFinal}
                            isSubmitting={isSubmitting}
                            error={submitError}
                        />
                        <div className="flex justify-center px-6 pb-8">
                            <button
                                onClick={() => setPage(5)}
                                disabled={isSubmitting}
                                className="border-2 border-green-800 rounded-[20px] h-[50] w-[400] hover:bg-green-800 hover:text-gray-400 text-green-800 disabled:cursor-not-allowed disabled:bg-gray-400 disabled:hover:bg-gray-400"
                            >
                                Kembali
                            </button>
                        </div>
                    </>
                )
            )}
        </div>
    )
}