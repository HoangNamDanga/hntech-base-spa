"use client";

import type { OrderDto } from "@/services/orderService";

interface OrderTableListProps {
  loading: boolean;
  items: OrderDto[];
  totalItems: number;
  page: number;
  pageSize: number;
  mutating?: boolean;
  stockByProductId?: Map<number, number>;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onViewDetail: (order: OrderDto) => void;
  onCancelOrder: (order: OrderDto) => void;
}

function formatMoney(amount?: number | null): string {
  const value =
    typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return `${value.toLocaleString("vi-VN")}đ`;
}

function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderOrderStatusBadge(status?: number | string | null) {
  const key = String(status ?? "").toLowerCase();
  if (key === "0" || key === "pending") {
    return (
      <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-600/20">
        Chờ xác nhận
      </span>
    );
  }
  if (key === "1" || key === "confirmed") {
    return (
      <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-600/20">
        Đã xác nhận
      </span>
    );
  }
  if (key === "2" || key === "shipping") {
    return (
      <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-600/20">
        Đang giao hàng
      </span>
    );
  }
  if (key === "3" || key === "completed") {
    return (
      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
        Hoàn thành
      </span>
    );
  }
  if (key === "4" || key === "cancelled" || key === "canceled") {
    return (
      <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-600/20">
        Đã hủy
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
      {String(status ?? "Không rõ")}
    </span>
  );
}

function renderPaymentBadge(paymentStatus?: number | string | null) {
  const key = String(paymentStatus ?? "").toLowerCase();
  if (key === "1" || key === "paid") {
    return (
      <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
        Đã thanh toán
      </span>
    );
  }
  if (key === "2" || key === "refunded") {
    return (
      <span className="inline-flex rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
        Đã hoàn tiền
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
      Chưa thanh toán
    </span>
  );
}

function isCancelledStatus(status?: number | string | null): boolean {
  const key = String(status ?? "").toLowerCase();
  return key === "4" || key === "cancelled" || key === "canceled";
}

function isCompletedStatus(status?: number | string | null): boolean {
  const key = String(status ?? "").toLowerCase();
  return key === "3" || key === "completed";
}

export default function OrderTableList({
  loading,
  items,
  totalItems,
  page,
  pageSize,
  mutating = false,
  stockByProductId,
  onPageChange,
  onPageSizeChange,
  onViewDetail,
  onCancelOrder,
}: OrderTableListProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs md:shadow-xs">
      {/* Chế độ Mobile: Danh sách Card */}
      <div className="divide-y divide-slate-200 bg-slate-50/50 md:hidden">
        {loading ? (
          <div className="bg-white px-4 py-10 text-center text-sm text-slate-500">
            Đang tải danh sách đơn hàng...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white px-4 py-10 text-center text-sm text-slate-500">
            Không có đơn hàng nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          items.map((order) => {
            const canCancel =
              !isCancelledStatus(order.status) &&
              !isCompletedStatus(order.status);
            const orderItems = Array.isArray(order.items) ? order.items : [];

            return (
              <div
                key={order.id ?? order.orderCode}
                className="space-y-3 bg-white p-4"
              >
                {/* Header card: Mã đơn + Trạng thái */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {order.orderCode || `#${order.id}`}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {order.paymentMethod || "COD"} •{" "}
                      {formatDateTime(order.createdAt)}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {renderOrderStatusBadge(order.status)}
                  </div>
                </div>

                {/* Thông tin khách hàng */}
                <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs">
                  <div className="font-semibold text-slate-900">
                    {order.customerName}
                  </div>
                  <div className="mt-0.5 text-slate-600">
                    {order.customerPhone}
                  </div>
                  {order.shippingAddress && (
                    <div className="mt-0.5 text-slate-500">
                      {order.shippingAddress}
                    </div>
                  )}
                </div>

                {/* Sản phẩm & Tồn kho */}
                <div className="space-y-1.5 text-xs">
                  <div className="font-semibold uppercase tracking-wider text-[11px] text-slate-500">
                    Sản phẩm &amp; Tồn kho
                  </div>
                  {orderItems.length === 0 ? (
                    <span className="text-slate-400">—</span>
                  ) : (
                    <div className="space-y-1.5">
                      {orderItems.map((line, idx) => {
                        const currentStock =
                          typeof line.productId === "number"
                            ? stockByProductId?.get(line.productId)
                            : undefined;

                        return (
                          <div
                            key={line.id ?? `${line.productId}-${idx}`}
                            className="flex items-baseline justify-between gap-2 rounded-md border border-slate-100 bg-slate-50/60 px-2.5 py-1.5"
                          >
                            <span className="font-medium text-slate-800">
                              {line.productName ||
                                `Sản phẩm #${line.productId}`}{" "}
                              <span className="font-semibold text-slate-600">
                                &times;{line.quantity}
                              </span>
                            </span>
                            <span className="shrink-0 text-[11px]">
                              {typeof currentStock === "number" ? (
                                <span
                                  className={
                                    currentStock <= 0
                                      ? "font-semibold text-rose-600"
                                      : "font-medium text-emerald-700"
                                  }
                                >
                                  Tồn: {currentStock}
                                </span>
                              ) : (
                                <span className="text-slate-400">Tồn: —</span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tổng tiền & Thanh toán */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <div>
                    <div className="text-[11px] text-slate-500">Tổng tiền</div>
                    <div className="text-sm font-bold text-emerald-700">
                      {formatMoney(order.totalAmount)}
                    </div>
                  </div>
                  <div>{renderPaymentBadge(order.paymentStatus)}</div>
                </div>

                {/* Nút thao tác */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onViewDetail(order)}
                    className="flex-1 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0E98D8] hover:text-[#0E98D8]"
                  >
                    Chi tiết / Cập nhật
                  </button>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={mutating}
                      onClick={() => onCancelOrder(order)}
                      className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Hủy đơn
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Chế độ Desktop/Tablet: Bảng */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3">Mã đơn</th>
              <th className="px-4 py-3">Khách hàng</th>
              <th className="px-4 py-3">Sản phẩm &amp; Tồn kho</th>
              <th className="px-4 py-3">Tổng tiền</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Ngày tạo</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  Đang tải danh sách đơn hàng...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  Không có đơn hàng nào khớp với bộ lọc hiện tại.
                </td>
              </tr>
            ) : (
              items.map((order) => {
                const canCancel =
                  !isCancelledStatus(order.status) &&
                  !isCompletedStatus(order.status);
                const orderItems = Array.isArray(order.items)
                  ? order.items
                  : [];

                return (
                  <tr
                    key={order.id ?? order.orderCode}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <div className="font-bold text-slate-900">
                        {order.orderCode || `#${order.id}`}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {order.paymentMethod || "COD"}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <div className="font-semibold text-slate-900">
                        {order.customerName}
                      </div>
                      <div className="text-xs text-slate-600">
                        {order.customerPhone}
                      </div>
                      {order.shippingAddress && (
                        <div className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-400">
                          {order.shippingAddress}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top text-xs">
                      {orderItems.length === 0 ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <div className="max-w-xs space-y-1.5">
                          {orderItems.map((line, idx) => {
                            const currentStock =
                              typeof line.productId === "number"
                                ? stockByProductId?.get(line.productId)
                                : undefined;

                            return (
                              <div
                                key={line.id ?? `${line.productId}-${idx}`}
                                className="leading-snug"
                              >
                                <div className="line-clamp-1 font-medium text-slate-800">
                                  {line.productName ||
                                    `Sản phẩm #${line.productId}`}{" "}
                                  <span className="font-semibold text-slate-600">
                                    &times;{line.quantity}
                                  </span>
                                </div>
                                <div className="text-[11px]">
                                  {typeof currentStock === "number" ? (
                                    <span
                                      className={
                                        currentStock <= 0
                                          ? "font-semibold text-rose-600"
                                          : "font-medium text-emerald-700"
                                      }
                                    >
                                      Tồn kho: {currentStock}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">
                                      Tồn kho: —
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <div className="font-bold text-emerald-700">
                        {formatMoney(order.totalAmount)}
                      </div>
                      <div className="mt-1">
                        {renderPaymentBadge(order.paymentStatus)}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      {renderOrderStatusBadge(order.status)}
                    </td>

                    <td className="px-4 py-3.5 align-top text-xs text-slate-600">
                      {formatDateTime(order.createdAt)}
                    </td>

                    <td className="px-4 py-3.5 text-right align-top">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onViewDetail(order)}
                          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0E98D8] hover:text-[#0E98D8]"
                        >
                          Chi tiết / Cập nhật
                        </button>

                        {canCancel && (
                          <button
                            type="button"
                            disabled={mutating}
                            onClick={() => onCancelOrder(order)}
                            className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Hủy đơn
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 sm:flex-row">
        <div className="flex items-center gap-2">
          <span>Hiển thị</span>
          <select
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-[#0E98D8] focus:outline-none"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span>/ {totalItems} đơn hàng</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            &lsaquo; Trước
          </button>
          <span className="px-2 font-semibold text-slate-800">
            Trang {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sau &rsaquo;
          </button>
        </div>
      </div>
    </div>
  );
}
