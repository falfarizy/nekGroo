type Testimonial = {
    id: string
    quote: string
    author: string
}

const testimonials: Testimonial[] = [
    {
        id: "mochi",
        quote: "“Mochi pulang wangi dan bulunya lembut banget. Senang lihat dia nyaman selama dirawat.”",
        author: "Nadia · Cat parent Mochi",
    },
    {
        id: "kiko",
        quote: "“Kiko biasanya stres kalau ke tempat baru, tapi di sini dia santai sampai pulang.”",
        author: "Rani · Cat parent Kiko",
    },
    {
        id: "lulu",
        quote: "“Hasil grooming-nya rapi, kuku sudah dipotong, dan aroma shampoo-nya tahan lama.”",
        author: "Dimas · Cat parent Lulu",
    },
    {
        id: "mitra",
        quote: "“Booking gampang, tempatnya bersih, dan stafnya ramah banget sama Mitra.”",
        author: "Salsa · Cat parent Mitra",
    },
    {
        id: "oren",
        quote: "“Oren pulang dengan bulu mengkilap. Pasti bakal balik lagi ke sini.”",
        author: "Bagas · Cat parent Oren",
    },
]

function CardT({ quote, author }: Omit<Testimonial, "id">) {
    const initial = author.trim().charAt(0).toUpperCase()

    return (
        <article className="flex w-[78vw] max-w-[320px] shrink-0 snap-start flex-col justify-between gap-4 rounded-3xl border border-[#233D31]/10 bg-white p-5 sm:w-[330px] sm:p-6">
            <div className="space-y-2.5">
                <div className="flex items-center gap-1 text-[#2E6847]" aria-label="Rating 5 dari 5">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                            key={i}
                            className="h-3.5 w-3.5 fill-current"
                            viewBox="0 0 20 20"
                            aria-hidden="true"
                        >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    ))}
                </div>
                <p className="font-dmsans text-sm leading-relaxed text-[#233D31]">
                    {quote}
                </p>
            </div>

            <div className="flex items-center gap-2.5 border-t border-[#233D31]/10 pt-3.5">
                <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF3E8] font-fraunces text-xs font-semibold text-[#1D4734]"
                    aria-hidden="true"
                >
                    {initial}
                </span>
                <p className="font-dmsans text-xs font-semibold text-[#233D31]">
                    {author}
                </p>
            </div>
        </article>
    )
}

export default function UserTestim() {
    return (
        <section
            aria-labelledby="testimoni-title"
            className="flex w-full flex-col gap-6 bg-[#F4E1DC] py-10 sm:items-center sm:gap-8 sm:py-14"
        >
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 sm:items-center sm:px-6 sm:text-center">
                <p className="font-dmsans text-xs font-semibold tracking-wider text-[#233D31]/80 uppercase">
                    Cerita Para Pawrents
                </p>
                <h2
                    id="testimoni-title"
                    className="font-fraunces text-2xl font-medium text-[#233D31] sm:text-4xl"
                >
                    Happy Cat, Happy Human
                </h2>
            </div>

            {/* Mobile: native thumb-swipeable cards for easy reading */}
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden">
                {testimonials.map(({ id, quote, author }) => (
                    <CardT key={id} quote={quote} author={author} />
                ))}
            </div>

            {/* Tablet & Desktop: smooth marquee */}
            <div className="user-testim-viewport mx-auto hidden w-full max-w-[1600px] sm:block">
                <div className="user-testim-track">
                    {[0, 1].map((copy) => (
                        <div
                            key={copy}
                            className="flex shrink-0 gap-6 pr-6"
                            aria-hidden={copy === 1}
                        >
                            {testimonials.map(({ id, quote, author }) => (
                                <CardT key={`${copy}-${id}`} quote={quote} author={author} />
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
