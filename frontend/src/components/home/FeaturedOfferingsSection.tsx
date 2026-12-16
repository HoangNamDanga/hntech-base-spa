"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useServiceItemsQuery } from "@/hooks/useServiceItems";
import type { ServiceItemDto } from "@/services/serviceItemService";
import { uploadService } from "@/services/uploadService";

export interface FeaturedOfferingItem {
  id?: number;
  categoryId?: number;
  slug: string;
  category: string;
  title: string;
  summary: string;
  price?: string;
  rawPrice?: number;
  compareAtPrice?: string;
  thumbnailUrl?: string | null;
  stockQuantity?: number;
}

export interface FeaturedOfferingsSectionProps {
  showCart: boolean;
  items?: FeaturedOfferingItem[];
  onSelectForBooking: (title: string) => void;
  onAddToCart?: (item: FeaturedOfferingItem) => void;
}

const PAGE_SIZE = 3;
const TARGET_CATEGORY_INDEXES = [0, 1];

function formatCurrencyVnd(amount?: number | null): string | undefined {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return undefined;
  if (amount <= 0) return "Liên hệ";
  return `${amount.toLocaleString("vi-VN")}đ`;
}

function mapDtoToOffering(dto: ServiceItemDto): FeaturedOfferingItem {
  const effectivePrice =
    typeof dto.discountPrice === "number" && dto.discountPrice > 0
      ? dto.discountPrice
      : dto.price;

  const showStrike =
    typeof dto.discountPrice === "number" &&
    dto.discountPrice > 0 &&
    typeof dto.price === "number" &&
    dto.price > dto.discountPrice;

  return {
    id: dto.id,
    categoryId: dto.categoryId,
    slug: dto.slug || String(dto.id),
    category: dto.categoryTitle?.trim() || "Dịch vụ Spa",
    title: dto.title,
    summary:
      dto.shortDescription?.trim() ||
      dto.content?.replace(/<[^>]*>/g, " ").trim() ||
      "",
    price: formatCurrencyVnd(effectivePrice),
    rawPrice:
      typeof effectivePrice === "number" && Number.isFinite(effectivePrice)
        ? effectivePrice
        : undefined,
    compareAtPrice: showStrike ? formatCurrencyVnd(dto.price) : undefined,
    thumbnailUrl: dto.imageUrl
      ? uploadService.resolveImageUrl(dto.imageUrl)
      : null,
  };
}

function CategoryCarouselRow({
  categoryName,
  categoryItems,
  showCart,
  onSelectForBooking,
  onAddToCart,
}: {
  categoryName: string;
  categoryItems: FeaturedOfferingItem[];
  showCart: boolean;
  onSelectForBooking: (title: string) => void;
  onAddToCart?: (item: FeaturedOfferingItem) => void;
}) {
  const [pageIndex, setPageIndex] = useState(0);

  const totalPages = Math.max(1, Math.ceil(categoryItems.length / PAGE_SIZE));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  const visibleItems = useMemo(() => {
    const start = safePageIndex * PAGE_SIZE;
    return categoryItems.slice(start, start + PAGE_SIZE);
  }, [categoryItems, safePageIndex]);

  const canPrev = safePageIndex > 0;
  const canNext = safePageIndex < totalPages - 1;

  const handlePrev = () => {
    setPageIndex((prev) => Math.max(0, Math.min(prev, totalPages - 1) - 1));
  };

  const handleNext = () => {
    setPageIndex((prev) =>
      Math.min(totalPages - 1, Math.min(prev, totalPages - 1) + 1),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-emerald-950/10 pb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1 rounded-full bg-emerald-700" />
          <h3 className="text-lg font-bold text-emerald-950 sm:text-xl">
            {categoryName}
          </h3>
          {totalPages > 1 && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              {safePageIndex + 1}/{totalPages}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canPrev}
            aria-label={`Xem trước danh mục ${categoryName}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-emerald-800/20 bg-white text-sm font-bold text-emerald-950 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            &lsaquo;
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={!canNext}
            aria-label={`Xem tiếp danh mục ${categoryName}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-emerald-800/20 bg-white text-sm font-bold text-emerald-950 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            &rsaquo;
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {visibleItems.map((item) => {
          const outOfStock =
            typeof item.stockQuantity === "number" && item.stockQuantity <= 0;
          const detailHref = showCart
            ? `/san-pham/${encodeURIComponent(item.slug)}`
            : `/dich-vu/${encodeURIComponent(item.slug)}`;

          return (
            <div
              key={`${categoryName}-${item.slug}-${item.id ?? ""}`}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs transition hover:shadow-md"
            >
              <div>
                {item.thumbnailUrl && (
                  <Link
                    href={detailHref}
                    className="block aspect-4/3 w-full overflow-hidden border-b border-emerald-950/10 bg-slate-50"
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  </Link>
                )}

                <div className="p-6 pb-0">
                  <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                    {item.category}
                  </span>
                  <h4 className="mt-3 text-lg font-bold text-emerald-950">
                    <Link
                      href={detailHref}
                      className="transition hover:text-emerald-700"
                    >
                      {item.title}
                    </Link>
                  </h4>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-emerald-900/75">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-5">
                {showCart ? (
                  <div className="border-t border-emerald-950/10 pt-4">
                    {item.price && (
                      <div className="mb-3 flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-emerald-900/65">
                          Giá bán
                        </span>
                        <div className="flex items-baseline gap-2">
                          {item.compareAtPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {item.compareAtPrice}
                            </span>
                          )}
                          <span className="text-base font-extrabold text-emerald-800">
                            {item.price}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Link
                        href={detailHref}
                        className="flex-1 rounded-lg border border-emerald-800/25 px-3 py-2 text-center text-xs font-bold text-emerald-950 transition hover:bg-emerald-50"
                      >
                        Chi tiết
                      </Link>
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() =>
                          onAddToCart
                            ? onAddToCart(item)
                            : onSelectForBooking(item.title)
                        }
                        className="flex-1 cursor-pointer rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        {outOfStock ? "Hết hàng" : "Thêm vào giỏ"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-emerald-950/10 pt-4">
                    {item.price && (
                      <div className="mb-3 flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-emerald-900/65">
                          Giá tham khảo
                        </span>
                        <span className="text-sm font-extrabold text-emerald-800">
                          {item.price}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Link
                        href={detailHref}
                        className="flex-1 rounded-lg border border-emerald-800/25 px-3 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-emerald-950 transition hover:bg-emerald-50"
                      >
                        Chi tiết
                      </Link>
                      <button
                        type="button"
                        onClick={() => onSelectForBooking(item.title)}
                        className="flex-1 cursor-pointer rounded-lg bg-emerald-700 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
                      >
                        Đặt lịch
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function FeaturedOfferingsSection({
  showCart,
  items,
  onSelectForBooking,
  onAddToCart,
}: FeaturedOfferingsSectionProps) {
  const serviceQueryParams = useMemo(
    () => ({
      itemType: "Service" as const,
      isActive: true,
    }),
    [],
  );

  const productFallbackParams = useMemo(
    () => ({
      itemType: "Product" as const,
      isActive: true,
    }),
    [],
  );

  const shouldFetchServices = !showCart;
  const shouldFetchProductFallback = showCart && (!items || items.length === 0);

  const { data: serviceApiItems = [], isLoading: isServiceLoading } =
    useServiceItemsQuery(serviceQueryParams, {
      enabled: shouldFetchServices,
    });

  const { data: productFallbackItems = [], isLoading: isProductLoading } =
    useServiceItemsQuery(productFallbackParams, {
      enabled: shouldFetchProductFallback,
    });

  const effectiveItems = useMemo<FeaturedOfferingItem[]>(() => {
    if (showCart) {
      if (items && items.length > 0) {
        return items;
      }
      if (
        Array.isArray(productFallbackItems) &&
        productFallbackItems.length > 0
      ) {
        return productFallbackItems.map(mapDtoToOffering);
      }
      return [];
    }

    // Case showCart === false: dịch vụ Spa
    if (Array.isArray(serviceApiItems) && serviceApiItems.length > 0) {
      return serviceApiItems.map(mapDtoToOffering);
    }
    if (items && items.length > 0) {
      return items;
    }
    return [];
  }, [showCart, items, productFallbackItems, serviceApiItems]);

  const isLoading = showCart
    ? isProductLoading && (!items || items.length === 0)
    : isServiceLoading && effectiveItems.length === 0;

  const categoryGroups = useMemo(() => {
    const hasAnyCategoryId = effectiveItems.some(
      (item) => typeof item.categoryId === "number",
    );

    const map = new Map<string, FeaturedOfferingItem[]>();

    if (hasAnyCategoryId) {
      const sortedItems = [...effectiveItems].sort((a, b) => {
        const catA = a.categoryId ?? Number.MAX_SAFE_INTEGER;
        const catB = b.categoryId ?? Number.MAX_SAFE_INTEGER;
        if (catA !== catB) return catA - catB;
        return (b.id ?? 0) - (a.id ?? 0);
      });

      for (const item of sortedItems) {
        const catName = (item.category || "Khác").trim();
        if (!map.has(catName)) {
          map.set(catName, []);
        }
        map.get(catName)!.push(item);
      }
    } else {
      for (let i = effectiveItems.length - 1; i >= 0; i--) {
        const item = effectiveItems[i];
        const catName = (item.category || "Khác").trim();
        if (!map.has(catName)) {
          map.set(catName, []);
        }
        map.get(catName)!.unshift(item);
      }
    }

    const allEntries = Array.from(map.entries());

    return TARGET_CATEGORY_INDEXES.filter(
      (idx) => idx >= 0 && idx < allEntries.length,
    ).map((idx) => {
      const [categoryName, categoryItems] = allEntries[idx];
      return {
        categoryName,
        categoryItems,
      };
    });
  }, [effectiveItems]);

  return (
    <section
      id="featured-offerings"
      className="border-t border-emerald-950/10 bg-[#F7FAF7]"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-10 flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {showCart ? "Cửa hàng trực tuyến" : "Danh mục dịch vụ nổi bật"}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {showCart
                ? "SẢN PHẨM NỔI BẬT"
                : "SẢN PHẨM DỊCH VỤ TIÊU BIỂU CỦA CHÚNG TÔI"}
            </h2>
            <p className="mt-1 text-sm text-emerald-900/70">
              {showCart
                ? "Chọn mua sản phẩm chăm sóc chính hãng và đặt hàng trực tiếp trên website"
                : "Khám phá các liệu trình chăm sóc và thư giãn được khách hàng ưa chuộng"}
            </p>
          </div>
          <Link
            href={showCart ? "/san-pham" : "/dich-vu"}
            className="rounded-lg border border-emerald-800/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-900 transition hover:bg-emerald-50"
          >
            Xem tất cả
          </Link>
        </div>

        {categoryGroups.length === 0 ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-8 text-center text-sm text-emerald-900/70">
            {isLoading ? "Đang tải dữ liệu..." : "Chưa có dữ liệu hiển thị."}
          </div>
        ) : (
          <div className="space-y-10">
            {categoryGroups.map((group) => (
              <CategoryCarouselRow
                key={group.categoryName}
                categoryName={group.categoryName}
                categoryItems={group.categoryItems}
                showCart={showCart}
                onSelectForBooking={onSelectForBooking}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
