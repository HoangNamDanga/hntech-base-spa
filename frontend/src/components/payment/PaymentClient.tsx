"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getEffectiveUnitPrice,
  useCart,
  type CartItem,
} from "@/context/CartContext";
import { orderService } from "@/services/orderService";
import { uploadService } from "@/services/uploadService";

const CHECKOUT_SUMMARY_KEY = "hnshop_checkout_summary";

interface CheckoutSummaryStorage {
  subtotal?: number;
  discount?: number;
  promoCode?: string | null;
  total?: number;
}

interface CompletedOrderInfo {
  orderCode: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  paymentMethod: "COD" | "BANK_TRANSFER";
  note?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  total: number;
}

function formatVnd(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return "0đ";
  }
  return `${Math.round(amount).toLocaleString("vi-VN")}đ`;
}

function resolveMediaUrl(raw?: string | null): string {
  if (!raw) return "";
  const helper = uploadService as unknown as {
    resolveImageUrl?: (url: string) => string;
  };
  return typeof helper.resolveImageUrl === "function"
    ? helper.resolveImageUrl(raw)
    : raw;
}

function readCheckoutSummary(): CheckoutSummaryStorage | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CHECKOUT_SUMMARY_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CheckoutSummaryStorage;
  } catch {
    return null;
  }
}

function extractOrderCode(raw: unknown): string {
  if (raw && typeof raw === "object") {
    const obj = raw as {
      id?: string | number;
      orderCode?: string;
      code?: string;
      orderNumber?: string;
      data?: {
        id?: string | number;
        orderCode?: string;
        code?: string;
      };
    };
    const candidate =
      obj.orderCode ||
      obj.code ||
      obj.orderNumber ||
      obj.data?.orderCode ||
      obj.data?.code ||
      obj.id ||
      obj.data?.id;
    if (
      candidate !== undefined &&
      candidate !== null &&
      String(candidate).trim()
    ) {
      return String(candidate).trim();
    }
  }
  return `DH${Date.now().toString().slice(-8)}`;
}

export function PaymentClient() {
  const router = useRouter();
  const { items, totalItems, totalAmount, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "BANK_TRANSFER">(
    "COD",
  );

  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] =
    useState<CompletedOrderInfo | null>(null);

  const resetFormInputs = () => {
    setCustomerName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setNote("");
    setPaymentMethod("COD");
    setPromoCode(null);
    setDiscountAmount(0);
    setErrorMsg(null);
  };

  useEffect(() => {
    const summary = readCheckoutSummary();
    if (!summary) return;
    if (typeof summary.discount === "number" && summary.discount > 0) {
      setDiscountAmount(summary.discount);
    }
    if (typeof summary.promoCode === "string" && summary.promoCode.trim()) {
      setPromoCode(summary.promoCode.trim());
    }
  }, []);

  useEffect(() => {
    if (items.length > 0 && completedOrder) {
      setCompletedOrder(null);
      resetFormInputs();
    }
  }, [items.length, completedOrder]);

  const effectiveDiscount = useMemo(
    () => Math.min(Math.max(0, discountAmount), totalAmount),
    [discountAmount, totalAmount],
  );

  const finalTotal = useMemo(
    () => Math.max(0, totalAmount - effectiveDiscount),
    [totalAmount, effectiveDiscount],
  );

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg("Giỏ hàng hiện đang trống.");
      return;
    }

    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      setErrorMsg("Vui lòng nhập họ và tên người nhận.");
      return;
    }

    const digitsOnly = trimmedPhone.replace(/\D/g, "");
    if (digitsOnly.length < 9 || digitsOnly.length > 12) {
      setErrorMsg("Vui lòng nhập số điện thoại hợp lệ.");
      return;
    }

    if (!trimmedAddress) {
      setErrorMsg("Vui lòng nhập địa chỉ giao hàng chi tiết.");
      return;
    }

    setSubmitting(true);

    const snapshotItems = items.map((it) => ({ ...it }));
    const snapshotSubtotal = totalAmount;
    const snapshotDiscount = effectiveDiscount;
    const snapshotTotal = finalTotal;

    const orderItemsPayload = snapshotItems
      .map((it) => ({
        productId: Number(it.productId),
        quantity: Math.max(1, Number(it.quantity) || 1),
      }))
      .filter((it) => Number.isFinite(it.productId) && it.productId > 0);

    if (orderItemsPayload.length === 0) {
      setErrorMsg("Dữ liệu sản phẩm trong giỏ hàng không hợp lệ.");
      setSubmitting(false);
      return;
    }

    const orderPayload = {
      customerName: trimmedName,
      customerPhone: trimmedPhone,
      customerEmail: email.trim() || null,
      shippingAddress: trimmedAddress,
      note: note.trim() || null,
      shippingFee: 0,
      discountAmount: snapshotDiscount,
      paymentMethod,
      items: orderItemsPayload,
    };

    try {
      const createdRes = await orderService.create(orderPayload);
      const orderCode = extractOrderCode(createdRes);

      clearCart();

      if (typeof window !== "undefined") {
        try {
          window.sessionStorage.removeItem(CHECKOUT_SUMMARY_KEY);
        } catch {
          // Bỏ qua nếu trình duyệt chặn sessionStorage
        }
      }

      setCompletedOrder({
        orderCode,
        customerName: trimmedName,
        phone: trimmedPhone,
        email: email.trim() || undefined,
        address: trimmedAddress,
        paymentMethod,
        note: note.trim() || undefined,
        items: snapshotItems,
        subtotal: snapshotSubtotal,
        discount: snapshotDiscount,
        promoCode,
        total: snapshotTotal,
      });

      resetFormInputs();
    } catch (err) {
      const apiMsg = (
        err as { response?: { data?: { message?: string; title?: string } } }
      )?.response?.data;
      const msg =
        apiMsg?.message ||
        apiMsg?.title ||
        (err instanceof Error && err.message) ||
        "Không thể gửi đơn hàng lúc này. Vui lòng thử lại hoặc liên hệ hotline.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-7">
      {/* Stepper tiến trình */}
      <div className="mb-7 flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider sm:gap-3 sm:text-sm">
        <Link
          href="/cart"
          className="text-slate-400 transition hover:text-slate-700"
        >
          GIỎ HÀNG
        </Link>
        <span className="text-slate-300">&gt;</span>
        <span className={completedOrder ? "text-slate-400" : "text-slate-900"}>
          CHI TIẾT THANH TOÁN
        </span>
        <span className="text-slate-300">&gt;</span>
        <span className={completedOrder ? "text-[#16a34a]" : "text-slate-300"}>
          ĐƠN HÀNG HOÀN TẤT
        </span>
      </div>

      {/* Trạng thái đặt hàng thành công */}
      {completedOrder ? (
        <div className="rounded-lg border border-emerald-200 bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="inline-block rounded bg-emerald-50 px-3 py-1 text-xs font-bold uppercase text-[#15803d]">
                Đặt hàng thành công
              </span>
              <h1 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Cảm ơn {completedOrder.customerName} đã đặt hàng tại HN-SHOP!
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Mã đơn hàng:{" "}
                <strong className="font-mono text-slate-900">
                  #{completedOrder.orderCode}
                </strong>{" "}
                — Bộ phận CSKH sẽ liên hệ xác nhận qua số{" "}
                <strong className="text-slate-900">
                  {completedOrder.phone}
                </strong>{" "}
                trong thời gian sớm nhất.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/products"
                className="rounded bg-[#16a34a] px-4 py-2.5 text-xs font-bold uppercase text-white transition hover:bg-[#15803d]"
              >
                Tiếp tục mua sắm
              </Link>
              <Link
                href="/"
                className="rounded border border-slate-300 px-4 py-2.5 text-xs font-bold uppercase text-slate-700 transition hover:bg-slate-50"
              >
                Về trang chủ
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-2 rounded border border-slate-200 bg-slate-50 p-4 text-sm lg:col-span-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
                Thông tin nhận hàng
              </h2>
              <p>
                <span className="text-slate-500">Người nhận:</span>{" "}
                <strong>{completedOrder.customerName}</strong>
              </p>
              <p>
                <span className="text-slate-500">Điện thoại:</span>{" "}
                <strong>{completedOrder.phone}</strong>
              </p>
              {completedOrder.email && (
                <p>
                  <span className="text-slate-500">Email:</span>{" "}
                  <strong>{completedOrder.email}</strong>
                </p>
              )}
              <p>
                <span className="text-slate-500">Địa chỉ:</span>{" "}
                <strong>{completedOrder.address}</strong>
              </p>
              <p>
                <span className="text-slate-500">Thanh toán:</span>{" "}
                <strong>
                  {completedOrder.paymentMethod === "BANK_TRANSFER"
                    ? "Chuyển khoản ngân hàng"
                    : "Thanh toán khi nhận hàng (COD)"}
                </strong>
              </p>
              {completedOrder.note && (
                <p>
                  <span className="text-slate-500">Ghi chú:</span>{" "}
                  <span>{completedOrder.note}</span>
                </p>
              )}
            </div>

            <div className="rounded border border-slate-200 bg-white p-4 lg:col-span-7">
              <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                Chi tiết sản phẩm đã đặt
              </h2>
              <div className="divide-y divide-slate-100 text-sm">
                {completedOrder.items.map((it) => {
                  const unit = getEffectiveUnitPrice(it);
                  return (
                    <div
                      key={String(it.productId)}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="line-clamp-1 font-medium text-slate-800">
                          {it.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatVnd(unit)} &times; {it.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 font-bold text-slate-900">
                        {formatVnd(unit * it.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Tạm tính</span>
                  <span>{formatVnd(completedOrder.subtotal)}</span>
                </div>
                {completedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#15803d]">
                    <span>
                      Ưu đãi
                      {completedOrder.promoCode
                        ? ` (${completedOrder.promoCode})`
                        : ""}
                    </span>
                    <span>-{formatVnd(completedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-black text-slate-950">
                  <span>Tổng thanh toán</span>
                  <span className="text-[#d91c24]">
                    {formatVnd(completedOrder.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : items.length === 0 ? (
        /* Giỏ hàng trống */
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <p className="text-base font-bold text-slate-800">
            Không có sản phẩm nào để thanh toán
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            Vui lòng thêm sản phẩm vào giỏ hàng trước khi tiến hành thanh toán.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/cart"
              className="rounded border border-slate-300 px-4 py-2.5 text-xs font-bold uppercase text-slate-700 transition hover:bg-slate-50"
            >
              Quay lại giỏ hàng
            </Link>
            <Link
              href="/products"
              className="rounded bg-[#16a34a] px-5 py-2.5 text-xs font-bold uppercase text-white transition hover:bg-[#15803d]"
            >
              Xem sản phẩm
            </Link>
          </div>
        </div>
      ) : (
        /* Form thanh toán */
        <form
          onSubmit={handleSubmitOrder}
          autoComplete="off"
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
        >
          {/* Cột trái: Thông tin khách hàng & phương thức thanh toán */}
          <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h1 className="text-base font-extrabold uppercase tracking-wide text-slate-900">
                Thông tin giao hàng
              </h1>
              <button
                type="button"
                onClick={() => router.push("/cart")}
                className="text-xs font-semibold text-[#16a34a] hover:underline"
              >
                &larr; Sửa giỏ hàng
              </button>
            </div>

            {errorMsg && (
              <div className="rounded border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Họ và tên <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="hnshop_customer_name"
                  autoComplete="off"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="h-10 w-full rounded border border-slate-300 px-3 text-sm text-slate-800 outline-none transition focus:border-[#16a34a]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Số điện thoại <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  name="hnshop_customer_phone"
                  autoComplete="off"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0912345678"
                  className="h-10 w-full rounded border border-slate-300 px-3 text-sm text-slate-800 outline-none transition focus:border-[#16a34a]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Email (tùy chọn)
              </label>
              <input
                type="email"
                name="hnshop_customer_email"
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="h-10 w-full rounded border border-slate-300 px-3 text-sm text-slate-800 outline-none transition focus:border-[#16a34a]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Địa chỉ nhận hàng <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="hnshop_shipping_address"
                autoComplete="off"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                className="h-10 w-full rounded border border-slate-300 px-3 text-sm text-slate-800 outline-none transition focus:border-[#16a34a]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Ghi chú đơn hàng
              </label>
              <textarea
                rows={3}
                name="hnshop_order_note"
                autoComplete="off"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Thời gian giao hàng, xuất hóa đơn, yêu cầu kỹ thuật..."
                className="w-full rounded border border-slate-300 p-3 text-sm text-slate-800 outline-none transition focus:border-[#16a34a]"
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                Phương thức thanh toán
              </h2>

              <div className="space-y-2.5">
                <label className="flex cursor-pointer items-start gap-3 rounded border border-slate-200 p-3.5 transition hover:border-[#16a34a]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-1 accent-[#16a34a]"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Thanh toán khi nhận hàng (COD)
                    </div>
                    <div className="text-xs text-slate-500">
                      Kiểm tra hàng và thanh toán trực tiếp cho đơn vị vận
                      chuyển.
                    </div>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded border border-slate-200 p-3.5 transition hover:border-[#16a34a]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="BANK_TRANSFER"
                    checked={paymentMethod === "BANK_TRANSFER"}
                    onChange={() => setPaymentMethod("BANK_TRANSFER")}
                    className="mt-1 accent-[#16a34a]"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Chuyển khoản ngân hàng
                    </div>
                    <div className="text-xs text-slate-500">
                      Chuyển khoản theo thông tin tài khoản HN-SHOP sau khi đặt
                      hàng.
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Cột phải: Tóm tắt đơn hàng & nút đặt hàng */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
            <h2 className="border-b border-slate-200 pb-3 text-sm font-extrabold uppercase tracking-wide text-slate-900">
              Đơn hàng của bạn ({totalItems} sản phẩm)
            </h2>

            <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto text-sm">
              {items.map((item) => {
                const unitPrice = getEffectiveUnitPrice(item);
                const imgUrl = resolveMediaUrl(item.imageUrl);
                return (
                  <div
                    key={String(item.productId)}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50 p-1">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={item.title}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-[10px] text-slate-400">
                            No img
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-xs font-semibold text-slate-800">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatVnd(unitPrice)} &times; {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-slate-900 sm:text-sm">
                      {formatVnd(unitPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Tạm tính</span>
                <span className="font-bold text-slate-900">
                  {formatVnd(totalAmount)}
                </span>
              </div>

              {effectiveDiscount > 0 && (
                <div className="flex items-center justify-between text-[#15803d]">
                  <span>Mã ưu đãi{promoCode ? ` (${promoCode})` : ""}</span>
                  <span className="font-bold">
                    -{formatVnd(effectiveDiscount)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span className="font-semibold text-[#15803d]">
                  Liên hệ / Thỏa thuận
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-black text-slate-950">
                <span>Tổng thanh toán</span>
                <span className="text-[#d91c24]">{formatVnd(finalTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full rounded bg-[#dc2626] px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-white shadow-2xs transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "ĐANG GỬI ĐƠN HÀNG..." : "ĐẶT HÀNG NGAY"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
