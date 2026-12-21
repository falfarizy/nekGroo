"use client"

import { useState } from "react"
import Link from "next/link"
import { SERVICES, hargaKitten, type Services } from "@/app/(site)/appointment/_components/formK/listServices"
import CheckIcon from "../icons/checkIcon"

type CatCategory = "adult" | "kitten"

function ServiceCard({
    service,
    category,
}: {
    service: Services
    category: CatCategory
}) {
    const isFeatured = service.id === "lengkap"
    const activePrice = category === "kitten" ? hargaKitten(service.harga) : service.harga
    const secondaryLabel =
        category === "kitten"
            ? `Adult: ${service.harga}`
            : `Kitten: ${hargaKitten(service.harga)}`

    return (
        <article
            className={`flex h-full flex-col justify-between rounded-3xl border p-5 transition sm:p-6 ${
                isFeatured
                    ? "border-[#2E6847] bg-[#2E6847] text-white shadow-md"
                    : "border-[#233D31]/12 bg-white text-[#233D31]"
            }`}
        >
            <div>
                <div className="mb-3 flex min-h-7 items-center justify-between gap-2">
                    <span
                        className={`font-dmsans text-[11px] font-semibold tracking-wider uppercase ${
                            isFeatured ? "text-[#DDEA9D]" : "text-[#5C6459]"
                        }`}
                    >
                        {category === "kitten" ? "Harga Kitten" : "Harga Adult"}
                    </span>
                    {isFeatured && (
                        <span className="rounded-full bg-[#DDEA9D] px-3 py-1 font-dmsans text-[10px] font-bold tracking-wide text-[#1D4734]">
                            REKOMENDASI
                        </span>
                    )}
                </div>

                <h3 className="font-fraunces text-2xl leading-snug font-medium">
                    {service.paket}
                </h3>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-dmsans text-3xl font-bold tracking-tight">
                        {activePrice}
                    </span>
                    <span
                        className={`font-dmsans text-xs font-medium ${
                            isFeatured ? "text-[#DDEA9D]" : "text-[#5C6459]"
                        }`}
                    >
                        {secondaryLabel}
                    </span>
                </div>

                <hr
                    className={`my-4 border-t ${
                        isFeatured ? "border-white/20" : "border-[#233D31]/10"
                    }`}
                />

                <ul className="space-y-3 font-dmsans text-sm leading-snug">
                    {service.layanan.map((item, index) => (
                        <li key={index} className="flex items-start gap-3">
                            <span className="mt-0.5 shrink-0">
                                <CheckIcon
                                    classname={
                                        isFeatured ? "text-[#DDEA9D]" : "text-[#2E6847]"
                                    }
                                />
                            </span>
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <Link
                href="/appointment"
                className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-5 py-3 font-dmsans text-sm font-semibold transition active:scale-[0.99] ${
                    isFeatured
                        ? "bg-[#DDEA9D] text-[#1D4734] hover:bg-[#d2e286]"
                        : "bg-[#1D4734] text-white hover:bg-[#153526]"
                }`}
            >
                Booking {service.paket}
            </Link>
        </article>
    )
}

export default function Layanan() {
    const [category, setCategory] = useState<CatCategory>("adult")
    const [activeTabId, setActiveTabId] = useState<string>(
        SERVICES.find((s) => s.id === "lengkap")?.id ?? SERVICES[0].id
    )

    const activeService =
        SERVICES.find((s) => s.id === activeTabId) ?? SERVICES[0]

    return (
        <section
            aria-labelledby="layanan-title"
            className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
        >
            {/* Header + Adult/Kitten Toggle */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <p className="font-dmsans text-xs font-semibold tracking-wider text-[#2E6847] uppercase">
                        Paket Grooming
                    </p>
                    <h2
                        id="layanan-title"
                        className="font-fraunces text-2xl font-medium text-[#233D31] sm:text-4xl"
                    >
                        Pilih Perawatan Si Meong
                    </h2>
                </div>

                {/* Mobile-friendly segmented toggle */}
                <div
                    role="group"
                    aria-label="Pilih kategori usia kucing"
                    className="inline-flex w-full rounded-full border border-[#233D31]/15 bg-white p-1 sm:w-auto"
                >
                    <button
                        type="button"
                        onClick={() => setCategory("adult")}
                        className={`flex-1 rounded-full px-4 py-2 font-dmsans text-xs font-bold transition sm:flex-initial ${
                            category === "adult"
                                ? "bg-[#1D4734] text-white"
                                : "text-[#5C6459] hover:text-[#233D31]"
                        }`}
                    >
                        Adult (Dewasa)
                    </button>
                    <button
                        type="button"
                        onClick={() => setCategory("kitten")}
                        className={`flex-1 rounded-full px-4 py-2 font-dmsans text-xs font-bold transition sm:flex-initial ${
                            category === "kitten"
                                ? "bg-[#1D4734] text-white"
                                : "text-[#5C6459] hover:text-[#233D31]"
                        }`}
                    >
                        Kitten (-Rp 5rb)
                    </button>
                </div>
            </div>

            {/* Mobile (< md): Package Pill Tabs + Single Focused Card */}
            <div className="flex flex-col gap-4 md:hidden">
                <div
                    role="tablist"
                    aria-label="Daftar paket grooming"
                    className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {SERVICES.map((service) => {
                        const selected = service.id === activeTabId
                        return (
                            <button
                                key={service.id}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                onClick={() => setActiveTabId(service.id)}
                                className={`shrink-0 rounded-full border px-4 py-2 font-dmsans text-xs font-bold transition ${
                                    selected
                                        ? "border-[#1D4734] bg-[#1D4734] text-white"
                                        : "border-[#233D31]/15 bg-white text-[#233D31]"
                                }`}
                            >
                                {service.paket.replace("Grooming ", "")}
                                {service.id === "lengkap" ? " ★" : ""}
                            </button>
                        )
                    })}
                </div>

                <ServiceCard service={activeService} category={category} />
            </div>

            {/* Tablet & Desktop (md+): Full Comparison Grid */}
            <div className="hidden gap-5 md:grid md:grid-cols-2 lg:grid-cols-4">
                {SERVICES.map((service) => (
                    <ServiceCard
                        key={service.id}
                        service={service}
                        category={category}
                    />
                ))}
            </div>
        </section>
    )
}
