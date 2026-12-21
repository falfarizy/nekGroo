"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

type PortoImages = {
    id: number
    src: string
    alt: string
}

const images: PortoImages[] = [
    { id: 1, src: "/images/port/kucing1.jpeg", alt: "Dokumentasi kucing pelanggan 1" },
    { id: 2, src: "/images/port/kucing2.jpeg", alt: "Dokumentasi kucing pelanggan 2" },
    { id: 3, src: "/images/port/kucing3.jpeg", alt: "Dokumentasi kucing pelanggan 3" },
    { id: 4, src: "/images/port/kucing4.jpeg", alt: "Dokumentasi kucing pelanggan 4" },
    { id: 5, src: "/images/port/kucing5.jpeg", alt: "Dokumentasi kucing pelanggan 5" },
    { id: 6, src: "/images/port/kucing6.jpeg", alt: "Dokumentasi kucing pelanggan 6" },
    { id: 7, src: "/images/port/kucing7.jpeg", alt: "Dokumentasi kucing pelanggan 7" },
]

function ScrollButton({
    direction,
    label,
    disabled,
    onClick,
}: {
    direction: -1 | 1
    label: string
    disabled: boolean
    onClick: (direction: -1 | 1) => void
}) {
    return (
        <button
            type="button"
            onClick={() => onClick(direction)}
            disabled={disabled}
            aria-label={label}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#233D31]/20 bg-white text-xl leading-none text-[#233D31] transition hover:border-[#1D4734] hover:bg-[#1D4734] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
            {direction === -1 ? "‹" : "›"}
        </button>
    )
}

export default function Porto() {
    const scrollRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)

    const updateScrollButtons = useCallback(() => {
        const el = scrollRef.current
        if (!el) return

        setCanScrollLeft(el.scrollLeft > 0)
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    }, [])

    useEffect(() => {
        const el = scrollRef.current
        if (!el) return

        updateScrollButtons()
        el.addEventListener("scroll", updateScrollButtons, { passive: true })
        window.addEventListener("resize", updateScrollButtons)

        return () => {
            el.removeEventListener("scroll", updateScrollButtons)
            window.removeEventListener("resize", updateScrollButtons)
        }
    }, [updateScrollButtons])

    const scrollImages = (direction: -1 | 1) => {
        const el = scrollRef.current
        if (!el) return

        const firstCard = el.firstElementChild as HTMLElement | null
        const distance = (firstCard?.offsetWidth ?? 240) + 12

        el.scrollBy({ left: direction * distance, behavior: "smooth" })
    }

    return (
        <section
            aria-labelledby="porto-title"
            className="w-full bg-[#EDF3E8] py-10 sm:py-14"
        >
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 sm:gap-7 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="font-dmsans text-xs font-semibold tracking-wider text-[#2E6847] uppercase">
                            Galeri NekGroo
                        </p>
                        <h2
                            id="porto-title"
                            className="font-fraunces text-2xl font-medium text-[#233D31] sm:text-4xl"
                        >
                            Dokumentasi Pelanggan
                        </h2>
                    </div>

                    <div className="hidden items-center gap-2 sm:flex">
                        <ScrollButton
                            direction={-1}
                            label="Gambar sebelumnya"
                            disabled={!canScrollLeft}
                            onClick={scrollImages}
                        />
                        <ScrollButton
                            direction={1}
                            label="Gambar berikutnya"
                            disabled={!canScrollRight}
                            onClick={scrollImages}
                        />
                    </div>

                    <span className="font-dmsans text-xs font-semibold text-[#5C6459] sm:hidden">
                        Geser →
                    </span>
                </div>

                {/* Edge-to-edge swipe feel on mobile */}
                <div
                    ref={scrollRef}
                    className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 scroll-smooth overscroll-x-contain [scrollbar-width:none] sm:mx-0 sm:gap-4 sm:px-0 [&::-webkit-scrollbar]:hidden"
                >
                    {images.map((img) => (
                        <figure
                            key={img.id}
                            className="group relative aspect-[4/5] w-[66vw] max-w-[260px] shrink-0 snap-start overflow-hidden rounded-3xl border border-[#233D31]/10 bg-white sm:w-[240px] lg:w-[260px]"
                        >
                            <Image
                                src={img.src}
                                alt={img.alt}
                                fill
                                sizes="(max-width: 640px) 66vw, 260px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    )
}
