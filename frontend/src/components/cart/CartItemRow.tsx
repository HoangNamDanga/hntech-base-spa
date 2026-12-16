"use client";

import Link from "next/link";
import { CartItem, getEffectiveUnitPrice } from "@/context/CartContext";

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: number | string, quantity: number) => void;
  onRemove: (productId: number | string) => void;
}

function formatVnd(amount: number): string {
  return `${Math.max(0, Math.round(amount)).toLocaleString("vi-VN")}đ`;
}

export default function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const unitPrice = getEffectiveUnitPrice(item);
  const hasSale =
    typeof item.salePrice === "number" &&
    item.salePrice > 0 &&
    item.salePrice < item.price;
  const lineTotal = unitPrice * item.quantity;
  const reachedMax =
    typeof item.maxStock === "number" &&
    item.maxStock > 0 &&
    item.quantity >= item.maxStock;

  return (
    <div className="flex flex-col gap-4 border-b border-emerald-950/10 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      {/* Ảnh & Thông tin sản phẩm */}
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-emerald-950/10 bg-emerald-50/50">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-emerald-800/60">
              Spa
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {item.slug ? (
            <Link
              href={`/san-pham/${encodeURIComponent(item.slug)}`}
              className="line-clamp-2 text-sm font-bold text-emerald-950 transition hover:text-emerald-700 sm:text-base"
            >
              {item.title}
            </Link>
          ) : (
            <h3 className="line-clamp-2 text-sm font-bold text-emerald-950 sm:text-base">
              {item.title}
            </h3>
          )}

          {item.sku && (
            <p className="mt-0.5 text-xs text-slate-500">Mã SP: {item.sku}</p>
          )}

          <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-extrabold text-emerald-800">
              {formatVnd(unitPrice)}
            </span>
            {hasSale && (
              <span className="text-xs text-slate-400 line-through">
                {formatVnd(item.price)}
              </span>
            )}
          </div>

          {typeof item.maxStock === "number" && item.maxStock > 0 && (
            <p className="mt-1 text-[11px] text-emerald-800/70">
              Còn lại: {item.maxStock} sản phẩm
            </p>
          )}
        </div>
      </div>

      {/* Bộ chọn số lượng, Thành tiền & Xóa */}
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="inline-flex items-center rounded-lg border border-emerald-900/15 bg-white">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
            aria-label="Giảm số lượng"
            className="flex h-8 w-8 cursor-pointer items-center justify-center text-sm font-bold text-emerald-950 transition hover:bg-emerald-50"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={item.maxStock ?? undefined}
            value={item.quantity}
            onChange={(e) => {
              const val = Number.parseInt(e.target.value, 10);
              if (Number.isFinite(val) && val >= 1) {
                onUpdateQuantity(item.productId, val);
              }
            }}
            aria-label="Số lượng"
            className="h-8 w-11 border-x border-emerald-900/10 text-center text-xs font-bold text-emerald-950 focus:outline-none"
          />
          <button
            type="button"
            disabled={reachedMax}
            onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
            aria-label="Tăng số lượng"
            className="flex h-8 w-8 cursor-pointer items-center justify-center text-sm font-bold text-emerald-950 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
        </div>

        <div className="min-w-24 text-right">
          <p className="text-sm font-extrabold text-emerald-950">
            {formatVnd(lineTotal)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.productId)}
          title="Xóa sản phẩm"
          aria-label={`Xóa ${item.title}`}
          className="cursor-pointer rounded-lg p-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
        >
          Xóa
        </button>
      </div>
    </div>
  );
}
