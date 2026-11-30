"use client"

import { useEffect, useState } from "react"
import type { HasilCekVoucher, ResponsCekVoucher } from "@/app/lib/voucher/types"

export interface ValidasiVoucher {
    hasil: Record<string, HasilCekVoucher>
    isLoading: boolean
    error: string | null
}

interface StateValidasi {
    kunci: string
    hasil: Record<string, HasilCekVoucher>
    error: string | null
}

const JEDA_CEK_MS = 300

// Ambil status dan aturan diskon langsung dari database lewat /api/voucher.
export function useValidasiVoucher(values: string[]): ValidasiVoucher {
    const [state, setState] = useState<StateValidasi>({
        kunci: "",
        hasil: {},
        error: null,
    })

    const kodeUnik = [
        ...new Set(values.map((value) => value.trim().toUpperCase()).filter(Boolean)),
    ]
    const kunciKode = kodeUnik.join("\u0000")
    const isLoading = kunciKode !== "" && state.kunci !== kunciKode

    useEffect(() => {
        const controller = new AbortController()
        const kodes = kunciKode ? kunciKode.split("\u0000") : []

        const timer = setTimeout(() => {
            if (kodes.length === 0) {
                // Kosongkan hasil agar kode yang sama dicek ulang saat diisi lagi.
                setState({ kunci: "", hasil: {}, error: null })
                return
            }

            void (async () => {
                try {
                    const response = await fetch("/api/voucher", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ kode: kodes }),
                        signal: controller.signal,
                    })

                    if (!response.ok) throw new Error("Gagal mengecek voucher")

                    const data = (await response.json()) as ResponsCekVoucher
                    if (controller.signal.aborted) return

                    setState({
                        kunci: kunciKode,
                        hasil: Object.fromEntries(
                            data.hasil.map((item) => [item.kode, item])
                        ),
                        error: null,
                    })
                } catch {
                    if (controller.signal.aborted) return

                    setState({
                        kunci: kunciKode,
                        hasil: {},
                        error: "Gagal mengecek voucher. Silakan coba lagi.",
                    })
                }
            })()
        }, kodes.length === 0 ? 0 : JEDA_CEK_MS)

        return () => {
            clearTimeout(timer)
            controller.abort()
        }
    }, [kunciKode])

    return {
        hasil: state.hasil,
        isLoading,
        error: !isLoading && kunciKode !== "" ? state.error : null,
    }
}
