"use client";

import { useState } from "react";
import { CartItem, getEffectiveUnitPrice } from "@/context/CartContext";

export interface CheckoutCustomerInfo {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  note: string;
  paymentMethod: "COD" | "BANK_TRANSFER";
}

interface CartCheckoutSummaryProps {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  submitting?: boolean;
  onSubmitOrder: (info: CheckoutCustomerInfo) => Promise<void> | void;
}

function formatVnd(amount: number): string {
  return `${Math.max(0, Math.round(amount)).toLocaleString("vi-VN")}đ`;
}

export default function CartCheckoutSummary({
  items,
  totalItems,
  totalAmount,
  submitting = false,
  onSubmitOrder,
}: CartCheckoutSummaryProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "BANK_TRANSFER">(
    "COD",
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const originalSubtotal = items.reduce(
    (sum, it) => sum + (Number(it.price) || 0) * it.quantity,
    0,
  );
  const discountAmount = Math.max(
    0,
    originalSubtotal -
      items.reduce(
        (sum, it) => sum + getEffectiveUnitPrice(it) * it.quantity,
        0,
      ),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!customerName.trim()) {
      setErrorMsg("Vui lòng nhập họ và tên người nhận.");
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg("Vui lòng nhập số điện thoại liên hệ.");
      return;
    }
    if (!shippingAddress.trim()) {
      setErrorMsg("Vui lòng nhập địa chỉ nhận hàng.");
      return;
    }

    await onSubmitOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
      note: note.trim(),
      paymentMethod,
    });
  };

  return (
    <aside className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs">
      <h2 className="text-base font-extrabold text-emerald-950">
        Thông tin đặt hàng
      </h2>
      <p className="mt-1 text-xs text-emerald-900/70">
        Điền thông tin nhận hàng để HNTech Spa xác nhận đơn của bạn
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-semibold text-emerald-950">
            Họ và tên <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nguyễn Văn A"
            className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <label className="mb-1 block text-xs font-semibold text-emerald-950">
              Số điện thoại <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="09xx xxx xxx"
              className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-emerald-950">
              Email (không bắt buộc)
            </label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="email@domain.com"
              className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-emerald-950">
            Địa chỉ nhận hàng <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
            className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-emerald-950">
            Phương thức thanh toán
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("COD")}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                paymentMethod === "COD"
                  ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                  : "border-emerald-900/15 text-slate-600 hover:bg-slate-50"
              }`}
            >
              Thanh toán khi nhận (COD)
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("BANK_TRANSFER")}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                paymentMethod === "BANK_TRANSFER"
                  ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                  : "border-emerald-900/15 text-slate-600 hover:bg-slate-50"
              }`}
            >
              Chuyển khoản ngân hàng
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-emerald-950">
            Ghi chú đơn hàng
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Thời gian giao mong muốn hoặc lưu ý thêm..."
            className="w-full rounded-lg border border-emerald-900/15 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        {/* Tổng kết tiền */}
        <div className="space-y-2 border-t border-emerald-950/10 pt-3.5 text-xs">
          <div className="flex items-center justify-between text-emerald-900/80">
            <span>Số lượng sản phẩm</span>
            <span className="font-semibold">{totalItems}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex items-center justify-between text-emerald-700">
              <span>Tiết kiệm khuyến mãi</span>
              <span className="font-semibold">
                −{formatVnd(discountAmount)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-emerald-900/80">
            <span>Phí vận chuyển</span>
            <span className="font-semibold">Xác nhận khi gọi</span>
          </div>
          <div className="flex items-baseline justify-between border-t border-emerald-950/10 pt-2.5">
            <span className="text-sm font-bold text-emerald-950">
              Tổng thanh toán
            </span>
            <span className="text-lg font-extrabold text-emerald-800">
              {formatVnd(totalAmount)}
            </span>
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="w-full cursor-pointer rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {submitting ? "Đang gửi đơn hàng..." : "Xác nhận đặt hàng"}
        </button>
      </form>
    </aside>
  );
}
