"use client";

import { useState } from "react";
import Link from "next/link";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import { useCart } from "@/context/CartContext";
import { useCreateOrderMutation } from "@/hooks/useOrders";
import { CreateOrderDto } from "@/services/orderService";
import CartItemRow from "./CartItemRow";
import CartCheckoutSummary, {
  CheckoutCustomerInfo,
} from "./CartCheckoutSummary";

const ENV_FEATURE_CART = process.env.NEXT_PUBLIC_FEATURE_CART !== "false";

export default function CartView() {
  const {
    items,
    totalItems,
    totalAmount,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const createOrderMutation = useCreateOrderMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderSuccessCode, setOrderSuccessCode] = useState<string | null>(null);

  const handleSubmitOrder = async (info: CheckoutCustomerInfo) => {
    setSubmitError(null);

    const payload: CreateOrderDto = {
      customerName: info.customerName,
      customerPhone: info.customerPhone,
      customerEmail: info.customerEmail || null,
      shippingAddress: info.shippingAddress,
      note: info.note || null,
      paymentMethod: info.paymentMethod,
      items: items.map((it) => ({
        productId: Number(it.productId),
        quantity: it.quantity,
      })),
    };

    try {
      const created = await createOrderMutation.mutateAsync(payload);
      const code =
        created?.orderCode || (created?.id ? `#${created.id}` : "MỚI");

      clearCart();
      setOrderSuccessCode(code);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Không thể gửi đơn hàng lúc này. Vui lòng thử lại hoặc liên hệ hotline.";
      setSubmitError(message);
    }
  };

  if (!ENV_FEATURE_CART) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F7FAF7] text-emerald-950">
        <HomeNavbar showCart={false} />
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
          <div className="w-full rounded-2xl border border-emerald-950/10 bg-white p-8 shadow-xs">
            <h1 className="text-xl font-extrabold text-emerald-950">
              Tính năng đặt hàng trực tuyến đang tạm tắt
            </h1>
            <p className="mt-2 text-sm text-emerald-900/75">
              Quý khách vui lòng tham khảo các liệu trình dịch vụ Spa và đặt
              lịch tư vấn trực tiếp với chúng tôi.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/home"
                className="rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
              >
                Về trang chủ
              </Link>
              <Link
                href="/dich-vu"
                className="rounded-lg border border-emerald-800/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-950 transition hover:bg-emerald-50"
              >
                Xem dịch vụ Spa
              </Link>
            </div>
          </div>
        </main>
        <HomeFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar showCart={true} cartCount={totalItems} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-emerald-900/70">
          <Link href="/home" className="hover:text-emerald-700">
            Trang chủ
          </Link>
          <span>/</span>
          <span className="font-semibold text-emerald-950">Giỏ hàng</span>
        </nav>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-emerald-950 sm:text-3xl">
              Giỏ hàng của bạn
            </h1>
            <p className="mt-1 text-sm text-emerald-900/70">
              {totalItems > 0
                ? `Bạn đang có ${totalItems} sản phẩm trong giỏ hàng`
                : "Chưa có sản phẩm nào trong giỏ hàng"}
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
            >
              Xóa toàn bộ giỏ hàng
            </button>
          )}
        </div>

        {orderSuccessCode ? (
          <div className="rounded-2xl border border-emerald-700/25 bg-white p-8 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
              ✓
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-emerald-950">
              Đặt hàng thành công!
            </h2>
            <p className="mt-2 text-sm text-emerald-900/80">
              Mã đơn hàng của bạn là{" "}
              <span className="font-bold text-emerald-800">
                {orderSuccessCode}
              </span>
              . Nhân viên HNTech Spa sẽ liên hệ xác nhận trong thời gian sớm
              nhất.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/home"
                className="rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
              >
                Tiếp tục khám phá
              </Link>
              <Link
                href="/san-pham"
                className="rounded-lg border border-emerald-800/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-950 transition hover:bg-emerald-50"
              >
                Xem thêm sản phẩm
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center shadow-xs">
            <p className="text-base font-bold text-emerald-950">
              Giỏ hàng của bạn đang trống
            </p>
            <p className="mt-1.5 text-sm text-emerald-900/70">
              Hãy chọn thêm các sản phẩm chăm sóc da &amp; dưỡng sinh nổi bật để
              tiến hành đặt hàng.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/home#featured-offerings"
                className="rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
              >
                Xem sản phẩm nổi bật
              </Link>
              <Link
                href="/san-pham"
                className="rounded-lg border border-emerald-800/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-950 transition hover:bg-emerald-50"
              >
                Tất cả sản phẩm
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Danh sách sản phẩm */}
            <div className="lg:col-span-7 xl:col-span-8">
              <div className="rounded-2xl border border-emerald-950/10 bg-white px-5 py-2 shadow-xs sm:px-6">
                {items.map((item) => (
                  <CartItemRow
                    key={String(item.productId)}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <Link
                  href="/home#featured-offerings"
                  className="text-xs font-bold text-emerald-800 transition hover:text-emerald-950"
                >
                  ← Tiếp tục chọn thêm sản phẩm
                </Link>
              </div>
            </div>

            {/* Form đặt hàng */}
            <div className="lg:col-span-5 xl:col-span-4">
              {submitError && (
                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-600">
                  {submitError}
                </div>
              )}
              <CartCheckoutSummary
                items={items}
                totalItems={totalItems}
                totalAmount={totalAmount}
                submitting={createOrderMutation.isPending}
                onSubmitOrder={handleSubmitOrder}
              />
            </div>
          </div>
        )}
      </main>

      <HomeFooter />
    </div>
  );
}
