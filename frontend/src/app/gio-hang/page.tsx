import type { Metadata } from "next";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Giỏ hàng | HNTech Spa",
  description: "Xem lại sản phẩm đã chọn và hoàn tất đặt hàng tại HNTech Spa.",
};

export default function CartPage() {
  return <CartView />;
}
