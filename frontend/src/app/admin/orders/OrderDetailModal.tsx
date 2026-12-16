"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { OrderDto, UpdateOrderStatusDto } from "@/services/orderService";

interface OrderDetailModalProps {
  open: boolean;
  order: OrderDto | null;
  saving: boolean;
  stockByProductId?: Map<number, number>;
  onClose: () => void;
  onUpdateStatus: (
    orderId: number,
    payload: UpdateOrderStatusDto,
  ) => Promise<void>;
}
function normalizeOrderStatusValue(status?: number | string | null): number {
  const key = String(status ?? "0").toLowerCase();
  if (key === "1" || key === "confirmed") return 1;
  if (key === "2" || key === "shipping") return 2;
  if (key === "3" || key === "completed") return 3;
  if (key === "4" || key === "cancelled" || key === "canceled") return 4;
  return 0;
}

function normalizePaymentStatusValue(status?: number | string | null): number {
  const key = String(status ?? "0").toLowerCase();
  if (key === "1" || key === "paid") return 1;
  if (key === "2" || key === "refunded") return 2;
  return 0;
}

function formatMoney(amount?: number | null): string {
  const value =
    typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return `${value.toLocaleString("vi-VN")}đ`;
}

export default function OrderDetailModal({
  open,
  order,
  saving,
  stockByProductId,
  onClose,
  onUpdateStatus,
}: OrderDetailModalProps) {
  const [status, setStatus] = useState<number>(0);
  const [paymentStatus, setPaymentStatus] = useState<number>(0);

  useEffect(() => {
    if (order) {
      setStatus(normalizeOrderStatusValue(order.status));
      setPaymentStatus(normalizePaymentStatusValue(order.paymentStatus));
    }
  }, [order]);

  if (!open || !order) return null;

  const items = Array.isArray(order.items) ? order.items : [];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!order.id) return;
    await onUpdateStatus(order.id, {
      status,
      paymentStatus,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0E98D8]">
              Chi tiết đơn hàng
            </span>
            <h3 className="mt-0.5 text-xl font-bold text-slate-900">
              {order.orderCode || `Đơn hàng #${order.id}`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            Đóng
          </button>
        </div>

        {/* Thông tin khách hàng */}
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-slate-500">Khách hàng</span>
            <p className="font-semibold text-slate-900">{order.customerName}</p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Số điện thoại</span>
            <p className="font-semibold text-slate-900">
              {order.customerPhone}
            </p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Email</span>
            <p className="text-slate-800">{order.customerEmail || "—"}</p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Thanh toán</span>
            <p className="font-medium text-slate-800">
              {order.paymentMethod || "COD"}
            </p>
          </div>
          <div className="sm:col-span-2">
            <span className="text-xs text-slate-500">Địa chỉ giao hàng</span>
            <p className="text-slate-800">{order.shippingAddress || "—"}</p>
          </div>
          {order.note && (
            <div className="sm:col-span-2">
              <span className="text-xs text-slate-500">Ghi chú đơn hàng</span>
              <p className="text-slate-800">{order.note}</p>
            </div>
          )}
        </div>

        {/* Danh sách sản phẩm */}
        <div className="mt-5">
          <h4 className="text-sm font-bold text-slate-900">
            Sản phẩm trong đơn ({items.length})
          </h4>
          <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {items.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                Không có dữ liệu chi tiết sản phẩm.
              </div>
            ) : (
              items.map((line, idx) => {
                const currentStock =
                  typeof line.productId === "number"
                    ? stockByProductId?.get(line.productId)
                    : undefined;

                return (
                  <div
                    key={line.id ?? `${line.productId}-${idx}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {line.productName || `Sản phẩm #${line.productId}`}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatMoney(line.unitPrice)} &times; {line.quantity}
                        {typeof currentStock === "number" && (
                          <span
                            className={`ml-2 font-medium ${
                              currentStock <= 0
                                ? "text-rose-600"
                                : "text-emerald-700"
                            }`}
                          >
                            (Tồn kho hiện tại: {currentStock})
                          </span>
                        )}
                      </p>
                    </div>
                    <p className="font-bold text-slate-900">
                      {formatMoney(
                        line.lineTotal ?? (line.unitPrice ?? 0) * line.quantity,
                      )}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Tạm tính</span>
              <span>{formatMoney(order.subTotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Phí vận chuyển</span>
              <span>{formatMoney(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Giảm giá</span>
              <span>-{formatMoney(order.discountAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-emerald-700">
              <span>Tổng thanh toán</span>
              <span>{formatMoney(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Cập nhật trạng thái */}
        <form
          onSubmit={handleSubmit}
          className="mt-5 border-t border-slate-200 pt-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Trạng thái đơn hàng
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              >
                <option value={0}>Chờ xác nhận</option>
                <option value={1}>Đã xác nhận</option>
                <option value={2}>Đang giao hàng</option>
                <option value={3}>Hoàn thành</option>
                <option value={4}>Đã hủy</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Trạng thái thanh toán
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              >
                <option value={0}>Chưa thanh toán</option>
                <option value={1}>Đã thanh toán</option>
                <option value={2}>Đã hoàn tiền</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-[#0E98D8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0c82b9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu trạng thái"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
