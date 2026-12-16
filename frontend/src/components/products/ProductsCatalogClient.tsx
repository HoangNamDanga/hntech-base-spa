"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import { useProductsQuery } from "@/hooks/useProducts";
import { useSettingsQuery } from "@/hooks/useSettings";
import { uploadService } from "@/services/uploadService";
import { useCart } from "@/context/CartContext";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";

const DEFAULT_HOTLINE_PHONE = "0845628668";
const DEFAULT_ZALO_PHONE = "0845628668";
const ENV_FEATURE_CART = process.env.NEXT_PUBLIC_FEATURE_CART !== "false";

const CART_TOGGLE_KEYS = [
  "show_cart",
  "enable_cart",
  "cart_enabled",
  "is_cart_enabled",
];

function parseBooleanSetting(rawValue?: string | null): boolean | undefined {
  if (rawValue === undefined || rawValue === null) return undefined;
  const normalized = rawValue.trim().toLowerCase();
  if (
    ["true", "1", "yes", "y", "on", "enable", "enabled", "active"].includes(
      normalized,
    )
  ) {
    return true;
  }
  if (
    [
      "false",
      "0",
      "no",
      "n",
      "off",
      "disable",
      "disabled",
      "inactive",
    ].includes(normalized)
  ) {
    return false;
  }
  return undefined;
}

function toSafeNumber(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : 0;
}

function formatPriceVnd(price?: number | null): string | undefined {
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    return undefined;
  }
  return `${price.toLocaleString("vi-VN")}đ`;
}

type SortOption = "newest" | "price-asc" | "price-desc";

const PAGE_SIZE = 9;

export default function ProductsCatalogClient() {
  const router = useRouter();
  const { totalItems, addItem } = useCart();

  const { data: products = [], isLoading } = useProductsQuery({
    isActive: true,
  });
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);

  const { hotlinePhone, zaloPhone, showCart } = useMemo(() => {
    const settingByKey = new Map<string, string>();
    for (const item of settings) {
      if (item.key) {
        settingByKey.set(item.key.trim().toLowerCase(), item.value ?? "");
      }
    }

    const hotlineItem = settings.find(
      (s) =>
        s.key?.toLowerCase().includes("hotline") ||
        s.key?.toLowerCase().includes("phone"),
    );
    const zaloItem = settings.find((s) =>
      s.key?.toLowerCase().includes("zalo"),
    );

    let resolvedShowCart = ENV_FEATURE_CART;
    for (const k of CART_TOGGLE_KEYS) {
      if (settingByKey.has(k)) {
        const parsed = parseBooleanSetting(settingByKey.get(k));
        if (parsed !== undefined) {
          resolvedShowCart = parsed;
          break;
        }
      }
    }
    resolvedShowCart = ENV_FEATURE_CART && resolvedShowCart;

    return {
      hotlinePhone: hotlineItem?.value || DEFAULT_HOTLINE_PHONE,
      zaloPhone: zaloItem?.value || DEFAULT_ZALO_PHONE,
      showCart: resolvedShowCart,
    };
  }, [settings]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      const name = (p.categoryName || "").trim();
      if (name) set.add(name);
    }
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const list = products.filter((p) => {
      const catName = (p.categoryName || "").trim();
      if (selectedCategory !== "all" && catName !== selectedCategory) {
        return false;
      }

      if (!keyword) return true;
      const titleMatch = p.title?.toLowerCase().includes(keyword);
      const descMatch = p.shortDescription?.toLowerCase().includes(keyword);
      const catMatch = catName.toLowerCase().includes(keyword);
      return Boolean(titleMatch || descMatch || catMatch);
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => toSafeNumber(a.price) - toSafeNumber(b.price));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => toSafeNumber(b.price) - toSafeNumber(a.price));
    } else {
      sorted.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
    }

    return sorted;
  }, [products, search, selectedCategory, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [search, selectedCategory, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  const handleBookingRedirect = (title: string) => {
    router.push(`/?subject=${encodeURIComponent(title)}#contact`);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar
        showCart={showCart}
        cartCount={totalItems}
        cartHref="/gio-hang"
      />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {showCart ? "Cửa hàng trực tuyến" : "Danh mục dịch vụ & sản phẩm"}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {showCart ? "TẤT CẢ SẢN PHẨM" : "DANH MỤC SẢN PHẨM & LIỆU TRÌNH"}
            </h1>
            <p className="mt-1 text-sm text-emerald-900/75">
              Khám phá các sản phẩm chăm sóc và liệu trình tại HNTech Spa
            </p>
          </div>

          <Link
            href="/"
            className="w-fit rounded-lg border border-emerald-800/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-900 transition hover:bg-emerald-50"
          >
            &larr; Trang chủ
          </Link>
        </div>

        {/* Bộ lọc & tìm kiếm */}
        <div className="mb-8 space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên sản phẩm, danh mục, mô tả..."
              className="rounded-lg border border-emerald-950/15 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none sm:col-span-2"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-emerald-950/15 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            >
              <option value="newest">Sắp xếp: Mới nhất</option>
              <option value="price-asc">Giá: Thấp đến cao</option>
              <option value="price-desc">Giá: Cao đến thấp</option>
            </select>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-emerald-950/10 pt-3">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === "all"
                    ? "bg-emerald-700 text-white"
                    : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                }`}
              >
                Tất cả ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-emerald-700 text-white"
                      : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Danh sách sản phẩm */}
        {isLoading ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center text-sm text-emerald-900/70">
            Đang tải danh sách sản phẩm...
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-emerald-900/70">
            Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {paginatedProducts.map((item) => {
              const numericPrice = toSafeNumber(item.price);
              const numericCompareAt =
                item.compareAtPrice !== undefined &&
                item.compareAtPrice !== null
                  ? toSafeNumber(item.compareAtPrice)
                  : undefined;
              const priceLabel = formatPriceVnd(numericPrice);
              const compareAtLabel = formatPriceVnd(numericCompareAt);
              const thumbUrl = item.thumbnailUrl
                ? uploadService.resolveImageUrl(item.thumbnailUrl)
                : null;
              const outOfStock =
                typeof item.stockQuantity === "number" &&
                item.stockQuantity <= 0;

              return (
                <div
                  key={item.id ?? item.slug}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs transition hover:shadow-md"
                >
                  <div>
                    {thumbUrl && (
                      <Link
                        href={`/san-pham/${encodeURIComponent(item.slug)}`}
                        className="block aspect-4/3 w-full overflow-hidden border-b border-emerald-950/10 bg-slate-50"
                      >
                        <img
                          src={thumbUrl}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-300 hover:scale-105"
                        />
                      </Link>
                    )}

                    <div className="p-6 pb-0">
                      <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                        {item.categoryName || "Sản phẩm"}
                      </span>
                      <Link href={`/san-pham/${encodeURIComponent(item.slug)}`}>
                        <h2 className="mt-3 text-lg font-bold text-emerald-950 transition-colors hover:text-emerald-700">
                          {item.title}
                        </h2>
                      </Link>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-emerald-900/75">
                        {item.shortDescription ||
                          "Sản phẩm chăm sóc & phục hồi chính hãng được khuyên dùng tại Spa."}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 pt-5">
                    {showCart ? (
                      <div className="border-t border-emerald-950/10 pt-4">
                        {priceLabel && (
                          <div className="mb-3 flex items-baseline justify-between gap-2">
                            <span className="text-xs font-medium text-emerald-900/65">
                              Giá bán
                            </span>
                            <div className="flex items-baseline gap-2">
                              {compareAtLabel && (
                                <span className="text-xs text-slate-400 line-through">
                                  {compareAtLabel}
                                </span>
                              )}
                              <span className="text-base font-extrabold text-emerald-800">
                                {priceLabel}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/san-pham/${encodeURIComponent(item.slug)}`}
                            className="flex-1 rounded-lg border border-emerald-800/25 px-3 py-2 text-center text-xs font-bold text-emerald-950 transition hover:bg-emerald-50"
                          >
                            Chi tiết
                          </Link>
                          <button
                            type="button"
                            disabled={outOfStock}
                            onClick={() => {
                              if (numericPrice <= 0) {
                                handleBookingRedirect(item.title);
                                return;
                              }
                              addItem({
                                productId: item.id ?? item.slug,
                                title: item.title,
                                slug: item.slug,
                                price: numericPrice,
                                imageUrl: thumbUrl,
                                quantity: 1,
                                maxStock: item.stockQuantity ?? null,
                              });
                            }}
                            className="flex-1 cursor-pointer rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                          >
                            {outOfStock ? "Hết hàng" : "Thêm vào giỏ"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="border-t border-emerald-950/10 pt-4">
                        <button
                          type="button"
                          onClick={() => handleBookingRedirect(item.title)}
                          className="w-full cursor-pointer rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
                        >
                          Đặt lịch tư vấn
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Phân trang */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-emerald-800/20 bg-white px-3.5 py-2 text-xs font-bold text-emerald-950 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              &lsaquo; Trước
            </button>
            <span className="px-3 text-xs font-semibold text-emerald-900">
              Trang {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer rounded-lg border border-emerald-800/20 bg-white px-3.5 py-2 text-xs font-bold text-emerald-950 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sau &rsaquo;
            </button>
          </div>
        )}
      </main>

      <FloatingContactAndLeadPopup
        hotlinePhone={hotlinePhone}
        zaloPhone={zaloPhone}
      />

      <HomeFooter />
    </div>
  );
}
