import { convertQRIS, validateQRIS } from "./core";

export const qrisString: string = "00020101021126570011ID.DANA.WWW011893600915301308550302090130855030303UMI51440014ID.CO.QRIS.WWW0215ID10264993412810303UMI5204594553033605802ID5912Drianz Store6011Kab. Sleman61055526463046A28";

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
