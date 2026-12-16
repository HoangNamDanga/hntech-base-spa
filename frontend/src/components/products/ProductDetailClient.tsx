"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";
import TestimonialsAndNewsSection from "@/components/home/TestimonialsAndNewsSection";
import { useProductsQuery } from "@/hooks/useProducts";
import { useNewsQuery } from "@/hooks/useNews";
import { useSettingsQuery } from "@/hooks/useSettings";
import { productService } from "@/services/productService";
import { uploadService } from "@/services/uploadService";
import { useCart } from "@/context/CartContext";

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

interface ProductDetailClientProps {
  slug: string;
}

export default function ProductDetailClient({
  slug,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { totalItems, addItem } = useCart();

  const { data: products = [], isLoading: isListLoading } = useProductsQuery({
    isActive: true,
  });
  const { data: newsList = [] } = useNewsQuery();
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const [detailFromApi, setDetailFromApi] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [loadingApi, setLoadingApi] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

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

  useEffect(() => {
    let cancelled = false;
    const serviceWithSlug = productService as unknown as {
      getBySlug?: (s: string) => Promise<Record<string, unknown>>;
    };

    if (!slug || typeof serviceWithSlug.getBySlug !== "function") {
      return;
    }

    setLoadingApi(true);
    serviceWithSlug
      .getBySlug(slug)
      .then((res) => {
        if (!cancelled && res && typeof res === "object") {
          setDetailFromApi(res);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDetailFromApi(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingApi(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const matchedFromList = useMemo(() => {
    return products.find((p) => p.slug === slug || String(p.id) === slug);
  }, [products, slug]);

  const product = useMemo(() => {
    if (!matchedFromList && !detailFromApi) return null;
    return {
      ...(matchedFromList || {}),
      ...(detailFromApi || {}),
    } as {
      id?: number | string;
      slug?: string;
      title?: string;
      categoryName?: string | null;
      shortDescription?: string | null;
      description?: string | null;
      content?: string | null;
      price?: number | string | null;
      compareAtPrice?: number | string | null;
      thumbnailUrl?: string | null;
      stockQuantity?: number | null;
      isActive?: boolean;
    };
  }, [matchedFromList, detailFromApi]);

  const relatedProducts = useMemo(() => {
    return products
      .filter(
        (p) =>
          p.slug !== slug &&
          String(p.id) !== slug &&
          (!product?.id || p.id !== product.id),
      )
      .slice(0, 3);
  }, [products, slug, product]);

  const activeNews = useMemo(
    () => newsList.filter((item) => item.isActive !== false),
    [newsList],
  );

  const isLoading = (!product && isListLoading) || (!product && loadingApi);
  const title = product?.title || "Sản phẩm / Liệu trình";
  const numericPrice = toSafeNumber(product?.price);
  const numericCompareAt =
    product?.compareAtPrice !== undefined && product?.compareAtPrice !== null
      ? toSafeNumber(product.compareAtPrice)
      : undefined;
  const priceLabel = formatPriceVnd(numericPrice);
  const compareAtLabel = formatPriceVnd(numericCompareAt);
  const thumbUrl = product?.thumbnailUrl
    ? uploadService.resolveImageUrl(product.thumbnailUrl)
    : null;
  const maxStock =
    typeof product?.stockQuantity === "number" && product.stockQuantity > 0
      ? product.stockQuantity
      : 99;
  const outOfStock =
    typeof product?.stockQuantity === "number" && product.stockQuantity <= 0;
  const richBody = product?.content || product?.description || "";

  const handleBooking = () => {
    router.push(`/?subject=${encodeURIComponent(title)}#contact`);
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (!showCart || numericPrice <= 0) {
      handleBooking();
      return;
    }

    const safeQty = Math.min(Math.max(1, quantity), maxStock);
    addItem({
      productId: product.id ?? product.slug ?? slug,
      title,
      slug: product.slug || slug,
      price: numericPrice,
      imageUrl: thumbUrl,
      quantity: safeQty,
      maxStock: product.stockQuantity ?? null,
    });
    setAddedNotice(true);
    window.setTimeout(() => setAddedNotice(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar
        showCart={showCart}
        cartCount={totalItems}
        cartHref="/gio-hang"
      />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <Link href="/san-pham" className="hover:text-emerald-900">
            &larr; Danh sách sản phẩm
          </Link>
          <span className="text-emerald-950/30">/</span>
          <Link href="/" className="hover:text-emerald-900">
            Trang chủ
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center text-sm text-emerald-900/70">
            Đang tải thông tin sản phẩm...
          </div>
        ) : !product || product.isActive === false ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center">
            <h1 className="text-xl font-bold text-emerald-950">
              Không tìm thấy sản phẩm hoặc liệu trình
            </h1>
            <p className="mt-2 text-sm text-emerald-900/70">
              Mục này có thể đã ngừng kinh doanh hoặc đường dẫn không tồn tại.
            </p>
            <Link
              href="/san-pham"
              className="mt-5 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-800"
            >
              Xem tất cả sản phẩm
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Cột trái: Ảnh sản phẩm */}
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-slate-50">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={title}
                      className="aspect-4/3 w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-4/3 w-full items-center justify-center bg-emerald-50 text-sm font-medium text-emerald-800/60">
                      Chưa có hình ảnh
                    </div>
                  )}
                </div>
              </div>

              {/* Cột phải: Thông tin & hành động */}
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <span className="inline-block rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {product.categoryName || "Sản phẩm & Liệu trình"}
                  </span>

                  <h1 className="mt-3 text-2xl font-bold leading-snug text-emerald-950 sm:text-3xl">
                    {title}
                  </h1>

                  {showCart && priceLabel && (
                    <div className="mt-4 flex flex-wrap items-baseline gap-3 border-y border-emerald-950/10 py-3.5">
                      <span className="text-2xl font-extrabold text-emerald-800">
                        {priceLabel}
                      </span>
                      {compareAtLabel && (
                        <span className="text-sm text-slate-400 line-through">
                          {compareAtLabel}
                        </span>
                      )}
                      {typeof product.stockQuantity === "number" && (
                        <span className="ml-auto text-xs font-medium text-emerald-900/65">
                          {outOfStock
                            ? "Tạm hết hàng"
                            : `Còn ${product.stockQuantity} sản phẩm`}
                        </span>
                      )}
                    </div>
                  )}

                  {product.shortDescription && (
                    <p className="mt-4 text-sm leading-relaxed text-emerald-900/80 sm:text-base">
                      {product.shortDescription}
                    </p>
                  )}
                </div>

                <div className="mt-6 space-y-4 border-t border-emerald-950/10 pt-5">
                  {showCart && numericPrice > 0 && (
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                        Số lượng:
                      </span>
                      <div className="inline-flex items-center rounded-lg border border-emerald-800/25">
                        <button
                          type="button"
                          disabled={outOfStock || quantity <= 1}
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="cursor-pointer px-3 py-1.5 text-sm font-bold text-emerald-950 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          -
                        </button>
                        <span className="min-w-10 text-center text-sm font-bold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          disabled={outOfStock || quantity >= maxStock}
                          onClick={() =>
                            setQuantity((q) => Math.min(maxStock, q + 1))
                          }
                          className="cursor-pointer px-3 py-1.5 text-sm font-bold text-emerald-950 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row">
                    {showCart && numericPrice > 0 ? (
                      <>
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={handleAddToCart}
                          className="flex-1 cursor-pointer rounded-xl bg-emerald-700 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          {outOfStock ? "Hết hàng" : "Thêm vào giỏ hàng"}
                        </button>
                        <button
                          type="button"
                          onClick={handleBooking}
                          className="cursor-pointer rounded-xl border border-emerald-800/25 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-emerald-950 transition hover:bg-emerald-50"
                        >
                          Đặt lịch tư vấn
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleBooking}
                        className="w-full cursor-pointer rounded-xl bg-emerald-700 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
                      >
                        Đặt lịch tư vấn
                      </button>
                    )}
                  </div>

                  {addedNotice && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                      <span>Đã thêm sản phẩm vào giỏ hàng.</span>
                      <Link
                        href="/gio-hang"
                        className="underline hover:text-emerald-950"
                      >
                        Xem giỏ hàng &rarr;
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {richBody && (
              <div className="mt-10 border-t border-emerald-950/10 pt-8">
                <h2 className="mb-4 text-lg font-bold text-emerald-950">
                  Thông tin chi tiết
                </h2>
                <div
                  className="max-w-none text-sm leading-relaxed text-slate-800 sm:text-base [&_figcaption]:mt-1.5 [&_figcaption]:text-center [&_figcaption]:text-xs [&_figcaption]:italic [&_figcaption]:text-slate-500 [&_figure]:my-4 [&_h2]:mb-2.5 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-emerald-950 [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-emerald-950 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2.5 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{ __html: richBody }}
                />
              </div>
            )}
          </div>
        )}

        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-lg font-bold text-emerald-950">
              Sản phẩm &amp; liệu trình liên quan
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProducts.map((item) => {
                const itemPrice = formatPriceVnd(toSafeNumber(item.price));
                const itemImg = item.thumbnailUrl
                  ? uploadService.resolveImageUrl(item.thumbnailUrl)
                  : null;

                return (
                  <Link
                    key={item.id ?? item.slug}
                    href={`/san-pham/${encodeURIComponent(item.slug)}`}
                    className="group overflow-hidden rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs transition hover:shadow-md"
                  >
                    {itemImg && (
                      <div className="aspect-4/3 w-full overflow-hidden rounded-xl bg-slate-50">
                        <img
                          src={itemImg}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <h3 className="mt-3 line-clamp-2 text-base font-bold text-emerald-950 group-hover:text-emerald-700">
                      {item.title}
                    </h3>
                    {showCart && itemPrice && (
                      <p className="mt-1.5 text-sm font-extrabold text-emerald-800">
                        {itemPrice}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <FloatingContactAndLeadPopup
        hotlinePhone={hotlinePhone}
        zaloPhone={zaloPhone}
      />

      <TestimonialsAndNewsSection newsList={activeNews} />

      <HomeFooter />
    </div>
  );
}
