"use client";

import React from "react";
import Link from "next/link";
import { uploadService } from "@/services/uploadService";
import { AddToCartButton } from "./AddToCartButton";

export interface CatalogProductItem {
  id: number | string;
  title?: string;
  name?: string;
  slug?: string;
  sku?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  price?: number;
  compareAtPrice?: number | null;
  stockQuantity?: number;
  thumbnailUrl?: string | null;
  imageUrl?: string | null;
  isFeatured?: boolean;
  featured?: boolean;
  isActive?: boolean;
  categoryId?: number | string;
  categoryName?: string;
  categorySlug?: string;
  category?: {
    id?: number | string;
    name?: string;
    slug?: string;
  };
  createdAt?: string;
}

interface ProductCardProps {
  product: CatalogProductItem;
  onAddToCart?: (product: CatalogProductItem) => void;
}

function formatCurrency(value?: number): string {
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    return "Liên hệ báo giá";
  }
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
}

function resolveImage(rawUrl?: string | null): string {
  if (!rawUrl) return "";
  const helper = uploadService as unknown as {
    resolveImageUrl?: (u: string) => string;
  };
  return typeof helper.resolveImageUrl === "function"
    ? helper.resolveImageUrl(rawUrl)
    : rawUrl;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const title = product.title || product.name || "Sản phẩm";
  const href = product.slug ? `/products/${product.slug}` : "/products";
  const imgSrc = resolveImage(product.thumbnailUrl || product.imageUrl);
  const price = typeof product.price === "number" ? product.price : 0;
  const compareAt =
    typeof product.compareAtPrice === "number" ? product.compareAtPrice : null;
  const hasDiscount = compareAt !== null && compareAt > price && price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((compareAt - price) / compareAt) * 100)
    : 0;
  const stock =
    typeof product.stockQuantity === "number" ? product.stockQuantity : null;
  const isFeatured = Boolean(product.isFeatured || product.featured);
  const categoryLabel = product.categoryName || product.category?.name;

  return (
    <div className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-[#16a34a] hover:shadow-sm">
      <Link
        href={href}
        className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-50 p-2"
      >
        <div className="absolute left-2 top-2 z-10 flex flex-col gap-1">
          {isFeatured && (
            <span className="rounded bg-[#16a34a] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              Nổi bật
            </span>
          )}
          {hasDiscount && discountPercent > 0 && (
            <span className="rounded bg-[#e11d2a] px-2 py-0.5 text-[10px] font-bold text-white">
              -{discountPercent}%
            </span>
          )}
        </div>

        {imgSrc ? (
          <img
            src={imgSrc}
            alt={title}
            className="max-h-full max-w-full object-contain transition duration-200 group-hover:scale-105"
          />
        ) : (
          <span className="text-xs font-medium text-slate-400">
            Chưa có ảnh
          </span>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate font-semibold text-[#15803d]">
            {categoryLabel || "Pin & Ắc quy"}
          </span>
          {stock !== null && (
            <span
              className={`shrink-0 font-medium ${
                stock > 0 ? "text-slate-500" : "text-red-600"
              }`}
            >
              {stock > 0 ? `Còn ${stock}` : "Liên hệ kho"}
            </span>
          )}
        </div>

        <Link href={href} className="mt-1">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 transition group-hover:text-[#16a34a]">
            {title}
          </h3>
        </Link>

        {product.sku && (
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            Mã: {product.sku}
          </p>
        )}

        {product.shortDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-[#e11d2a]">
              {formatCurrency(price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(compareAt)}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <Link
              href={href}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-xs font-semibold text-slate-700 transition hover:border-[#16a34a] hover:text-[#16a34a]"
            >
              Chi tiết
            </Link>
            <AddToCartButton
              product={{
                productId: product.id,
                title,
                slug: product.slug,
                sku: product.sku,
                price: hasDiscount && compareAt ? compareAt : price,
                salePrice: hasDiscount ? price : null,
                imageUrl: product.thumbnailUrl || product.imageUrl || null,
                maxStock: stock,
              }}
              className="flex-1 rounded-lg"
              onAdded={() => onAddToCart?.(product)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
