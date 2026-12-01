import { convertQRIS, validateQRIS } from "./core";

export const qrisString: string = "00020101021126610014COM.GO-JEK.WWW01189360091433353928750210G3353928750303UMI51440014ID.CO.QRIS.WWW0215ID10265187315460303UMI5204504553033605802ID5916IMPS_INFORMATIKA6010YOGYAKARTA61055516562070703A0163042013";

/**
 * Buat QRIS dinamis dari string QRIS statis di atas.
 * Nominal diambil dari total pembayaran appointment sehingga tidak perlu
 * mengubah string QRIS secara manual.
 */
export function buatQrisDinamis(totalPembayaran: number): string {
    if (
        !Number.isFinite(totalPembayaran) ||
        !Number.isInteger(totalPembayaran) ||
        totalPembayaran <= 0
    ) {
        throw new Error("Total pembayaran QRIS harus berupa angka bulat positif");
    }

    const validasi = validateQRIS(qrisString);
    if (!validasi.valid) {
        throw new Error(`QRIS tidak valid: ${validasi.errors.join(", ")}`);
    }

    return convertQRIS(qrisString, { amount: totalPembayaran });
}
