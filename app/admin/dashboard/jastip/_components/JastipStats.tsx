import { AlertTriangle, Boxes, CircleAlert, Package } from "lucide-react"
import StatCard from "./JastipStatCard"

export default function JastipStats({ products, totalStock, lowStock, emptyStock }: { products: import("./jastipTypes").Product[]; totalStock: number; lowStock: number; emptyStock: number }) {
  return (
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Jenis Produk"
          value={products.length}
          description="Produk terdaftar"
          icon={Package}
        />

        <StatCard
          title="Total Stok"
          value={totalStock}
          description="Jumlah seluruh barang"
          icon={Boxes}
        />

        <StatCard
          title="Stok Menipis"
          value={lowStock}
          description="Stok 1 hingga 5 barang"
          icon={AlertTriangle}
          variant="warning"
        />

        <StatCard
          title="Stok Habis"
          value={emptyStock}
          description="Produk tanpa persediaan"
          icon={CircleAlert}
          variant="danger"
        />
      </section>
  )
}
