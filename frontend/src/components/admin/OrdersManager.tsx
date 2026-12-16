"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useCancelOrderMutation,
  useOrdersQuery,
  useUpdateOrderStatusMutation,
} from "@/hooks/useOrders";
import type { OrderDto, UpdateOrderStatusDto } from "@/services/orderService";
import OrderTableList from "@/app/admin/orders/OrderTableList";
import OrderDetailModal from "@/app/admin/orders/OrderDetailModal";
import { useProductsQuery } from "@/hooks/useProducts";

type OrderStatusFilter =
  | "all"
  | "pending"
  | "confirmed"
  | "shipping"
  | "completed"
  | "cancelled";

function matchOrderStatusFilter(
  status: number | string | null | undefined,
  filter: OrderStatusFilter,
): boolean {
  if (filter === "all") return true;
  const key = String(status ?? "").toLowerCase();
  if (filter === "pending") return key === "0" || key === "pending";
  if (filter === "confirmed") return key === "1" || key === "confirmed";
  if (filter === "shipping") return key === "2" || key === "shipping";
  if (filter === "completed") return key === "3" || key === "completed";
  if (filter === "cancelled")
    return key === "4" || key === "cancelled" || key === "canceled";
  return true;
}

export default function OrdersManager() {
  const {
    data: orders = [],
    isLoading,
    refetch,
  } = useOrdersQuery(undefined, {
    enabled: true,
  });

  const { data: products = [] } = useProductsQuery(undefined, {
    enabled: true,
  });

  const updateStatusMutation = useUpdateOrderStatusMutation();
  const cancelOrderMutation = useCancelOrderMutation();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const stockByProductId = useMemo(() => {
    const map = new Map<number, number>();
    const list = Array.isArray(products)
      ? products
      : ((products as { items?: unknown[] })?.items ?? []);

    for (const raw of list) {
      const p = raw as {
        id?: number;
        stockQuantity?: number;
        stock?: number;
      };
      const stockVal =
        typeof p.stockQuantity === "number"
          ? p.stockQuantity
          : typeof p.stock === "number"
            ? p.stock
            : undefined;

      if (typeof p.id === "number" && typeof stockVal === "number") {
        map.set(p.id, stockVal);
      }
    }
    return map;
  }, [products]);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (!matchOrderStatusFilter(order.status, statusFilter)) {
        return false;
      }

      if (!keyword) return true;
      const codeMatch = order.orderCode?.toLowerCase().includes(keyword);
      const nameMatch = order.customerName?.toLowerCase().includes(keyword);
      const phoneMatch = order.customerPhone?.toLowerCase().includes(keyword);
      const addressMatch = order.shippingAddress
        ?.toLowerCase()
        .includes(keyword);
      return Boolean(codeMatch || nameMatch || phoneMatch || addressMatch);
    });
  }, [orders, search, statusFilter]);

  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, page, pageSize]);

  const handleUpdateStatus = async (
    orderId: number,
    payload: UpdateOrderStatusDto,
  ) => {
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const updated = await updateStatusMutation.mutateAsync({
        id: orderId,
        payload,
      });
      setSuccessMsg(
        `Đã cập nhật trạng thái đơn ${updated?.orderCode || `#${orderId}`}.`,
      );
      setDetailOpen(false);
      setSelectedOrder(null);
    } catch (err) {
      const apiMsg = (
        err as { response?: { data?: { message?: string; title?: string } } }
      )?.response?.data;
      setErrorMsg(
        apiMsg?.message ||
          apiMsg?.title ||
          "Không thể cập nhật trạng thái đơn hàng.",
      );
    }
  };

  const handleCancelOrder = async (order: OrderDto) => {
    if (!order.id) return;
    const confirmed = window.confirm(
      `Xác nhận hủy đơn hàng ${order.orderCode || `#${order.id}`} của khách ${order.customerName}?`,
    );
    if (!confirmed) return;

    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      await cancelOrderMutation.mutateAsync(order.id);
      setSuccessMsg(`Đã hủy đơn hàng ${order.orderCode || `#${order.id}`}.`);
    } catch (err) {
      const apiMsg = (
        err as { response?: { data?: { message?: string; title?: string } } }
      )?.response?.data;
      setErrorMsg(
        apiMsg?.message || apiMsg?.title || "Không thể hủy đơn hàng này.",
      );
    }
  };

  const mutating =
    updateStatusMutation.isPending || cancelOrderMutation.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Quản lý Đơn hàng
          </h2>
          <p className="text-sm text-slate-500">
            Theo dõi đơn đặt sản phẩm, cập nhật trạng thái xử lý &amp; thanh
            toán hoặc hủy đơn
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccessMsg(null);
            setErrorMsg(null);
            void refetch();
          }}
          className="inline-flex w-fit cursor-pointer items-center rounded-lg bg-[#0E98D8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0c82b9]"
        >
          Làm mới danh sách
        </button>
      </div>

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Bộ lọc & tìm kiếm */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo mã đơn, tên khách, số điện thoại, địa chỉ..."
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none sm:col-span-2"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatusFilter)}
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="shipping">Đang giao hàng</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      <OrderTableList
        loading={isLoading}
        items={paginatedOrders}
        totalItems={filteredOrders.length}
        page={page}
        pageSize={pageSize}
        mutating={mutating}
        stockByProductId={stockByProductId}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onViewDetail={(order) => {
          setSelectedOrder(order);
          setDetailOpen(true);
        }}
        onCancelOrder={handleCancelOrder}
      />

      <OrderDetailModal
        open={detailOpen}
        order={selectedOrder}
        saving={updateStatusMutation.isPending}
        stockByProductId={stockByProductId}
        onClose={() => {
          setDetailOpen(false);
          setSelectedOrder(null);
        }}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
