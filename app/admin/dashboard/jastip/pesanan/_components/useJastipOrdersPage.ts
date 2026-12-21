import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminPage } from "@/app/admin/_components/useAdminPage";
import type { JastipOrder } from "./types";

export function useJastipOrdersPage() {
  const [orders, setOrders] = useState<JastipOrder[]>([]);
  const [search, setSearch] = useState("");
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [verifyingId, setVerifyingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  const loadOrders = useCallback(async (silent = false) => {
    if (!silent) setFetching(true);
    setFetchError("");
    try {
      const response = await fetch("/api/admin/jastip-orders", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Gagal mengambil data pesanan jastip");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Gagal mengambil data pesanan jastip");
    } finally {
      if (!silent) setFetching(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/jastip-orders", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Gagal mengambil data pesanan jastip");
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setFetchError(err instanceof Error ? err.message : "Gagal mengambil data pesanan jastip");
      })
      .finally(() => {
        if (active) setFetching(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleVerify = useCallback(async (idPembayaran: number, action: "approve" | "reject") => {
    setVerifyingId(idPembayaran);
    setActionError("");
    try {
      const response = await fetch("/api/admin/payment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idPembayaran, action }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const msg =
          data && typeof data === "object" && "message" in data && typeof (data as { message?: unknown }).message === "string"
            ? (data as { message: string }).message
            : "Gagal memverifikasi pembayaran";
        throw new Error(msg);
      }
      await loadOrders(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Gagal memverifikasi pembayaran");
    } finally {
      setVerifyingId(null);
    }
  }, [loadOrders]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return orders;
    return orders.filter((order) => {
      const customer = order.pelanggan?.nama?.toLowerCase() || "";
      const phone = order.pelanggan?.phone?.toLowerCase() || "";
      const items = order.items.map((i) => i.namaBarang.toLowerCase()).join(" ");
      const code = `jt-${String(order.idJastip).padStart(4, "0")}`;
      return (
        customer.includes(keyword) ||
        phone.includes(keyword) ||
        items.includes(keyword) ||
        code.includes(keyword)
      );
    });
  }, [orders, search]);

  const pagination = useAdminPage(filtered);

  function handleSearch(value: string) {
    setSearch(value);
    pagination.resetPage();
  }

  const totalOrders = orders.length;
  const totalItems = orders.reduce((acc, o) => acc + o.items.reduce((s, i) => s + i.jumlah, 0), 0);
  const totalRevenue = orders.reduce((acc, o) => acc + Number(o.totalHarga || 0), 0);
  const pendingVerification = orders.reduce(
    (acc, o) => acc + o.payments.filter((p) => p.status === "waiting_verification").length,
    0,
  );

  return {
    orders,
    filtered,
    pageItems: pagination.pageItems,
    page: pagination.page,
    totalPages: pagination.totalPages,
    setPage: pagination.setPage,
    search,
    setSearch: handleSearch,
    fetching,
    fetchError,
    actionError,
    verifyingId,
    handleVerify,
    loadOrders: () => loadOrders(),
    totalOrders,
    totalItems,
    totalRevenue,
    pendingVerification,
  };
}