type Testimonial = {
    id: string;
    quote: string;
    author: string;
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
    return (
        <div className="flex w-[320px] max-w-[85vw] shrink-0 flex-col gap-[24] rounded-[24] bg-white p-[28]">
            <p className="text-[16px] text-black">{quote}</p>
            <p className="text-[13px] font-bold text-black">{author}</p>
        </div>
    )
}

export default function UserTestim() {
    return (
        <section
            aria-labelledby="testimoni-title"
            className="flex h-fit w-full flex-col items-center gap-8 bg-[#F4E1DC] px-6 py-10"
        >
            <div className="flex flex-col items-center gap-2 text-center">
                <p className="text-[13px] text-black font-dmsans">CERITA PARA PAWRENTS</p>
                <h2 id="testimoni-title" className="text-[38px] text-black font-fraunces">
                    Happy Cat, Happy Human
                </h2>
            </div>

            <div className="user-testim-viewport w-full">
                <div className="user-testim-track">
                    {[0, 1].map((copy) => (
                        <div
                            key={copy}
                            className="flex shrink-0 gap-[24] pr-[24]"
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
