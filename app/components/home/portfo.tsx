"use client"

import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

type PortoImages = {
    id: number
    src: string
    alt: string
}

const images: PortoImages[] = [
    {
        id: 1,
        src: "/images/port/kucing1.jpeg",
        alt: "Dokumentasi kucing pelanggan 1"
    },
    {
        id: 2,
        src: "/images/port/kucing2.jpeg",
        alt: "Dokumentasi kucing pelanggan 2"
    },
    {
        id: 3,
        src: "/images/port/kucing3.jpeg",
        alt: "Dokumentasi kucing pelanggan 3"
    },
    {
        id: 4,
        src: "/images/port/kucing4.jpeg",
        alt: "Dokumentasi kucing pelanggan 4"
    },
    {
        id: 5,
        src: "/images/port/kucing5.jpeg",
        alt: "Dokumentasi kucing pelanggan 5"
    },
    {
        id: 6,
        src: "/images/port/kucing6.jpeg",
        alt: "Dokumentasi kucing pelanggan 6"
    },
    {
        id: 7,
        src: "/images/port/kucing7.jpeg",
        alt: "Dokumentasi kucing pelanggan 7"
    },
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
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-[20px] leading-none text-[#233D31] transition-colors hover:border-green-800 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-40"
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
        const distance = (firstCard?.offsetWidth ?? 250) + 16

        el.scrollBy({ left: direction * distance, behavior: "smooth" })
    }

    return (
        <section className="flex flex-col gap-6 px-6 py-8 bg-[#EDF3E8]">
            <div className="flex items-center justify-between gap-4">
                <h2 className="font-fraunces text-[28px] text-black">
                    Dokumentasi Pelanggan
                </h2>
                <div className="flex gap-2">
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
            </div>

            <div
                ref={scrollRef}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {images.map((img) => (
                    <figure key={img.id} className="shrink-0 snap-start">
                        <Image
                            src={img.src}
                            alt={img.alt}
                            width={250}
                            height={250}
                            className="h-[250] w-[250] rounded-2xl object-cover"
                        />
                    </figure>
                ))}
            </div>
        </section>
    )
}
