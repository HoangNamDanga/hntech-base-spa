"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useNewsQuery } from "@/hooks/useNews";
import { useSettingsQuery } from "@/hooks/useSettings";
import { NewsDto } from "@/services/newsService";
import { uploadService } from "@/services/uploadService";
import { useCart } from "@/context/CartContext";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";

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

function formatNewsDate(item: NewsDto): string | null {
  const raw = item.publishedAt || item.createdAt;
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function renderNewsCard(item: NewsDto) {
  const dateLabel = formatNewsDate(item);
  const href = `/tin-tuc/${encodeURIComponent(item.slug || String(item.id))}`;

  return (
    <article
      key={item.id}
      className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs transition hover:shadow-md"
    >
      <Link href={href} className="flex flex-1 flex-col">
        {item.imageUrl && (
          <div className="overflow-hidden rounded-xl bg-slate-100">
            <img
              src={uploadService.resolveImageUrl(item.imageUrl)}
              alt={item.title}
              className="aspect-16/10 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          </div>
        )}
        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-emerald-950 transition-colors group-hover:text-emerald-700">
          {item.title}
        </h3>
        {item.summary && (
          <p className="mt-1.5 line-clamp-2 text-sm text-emerald-900/75">
            {item.summary}
          </p>
        )}
        {dateLabel && (
          <span className="mt-auto pt-3 text-xs text-emerald-700/80">
            {dateLabel}
          </span>
        )}
      </Link>
    </article>
  );
}

export default function NewsListPage() {
  const { totalItems } = useCart();
  const { data: newsList = [], isLoading } = useNewsQuery();
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const showCart = useMemo(() => {
    const settingByKey = new Map<string, string>();
    for (const item of settings) {
      if (item.key) {
        settingByKey.set(item.key.trim().toLowerCase(), item.value ?? "");
      }
    }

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
    return ENV_FEATURE_CART && resolvedShowCart;
  }, [settings]);

  const activeNews = useMemo(
    () => newsList.filter((item) => item.isActive !== false),
    [newsList],
  );

  const leadArticle = activeNews[0];
  const gridArticles = activeNews.slice(1, 4);
  const moreArticles = activeNews.slice(4);
  const leadDateLabel = leadArticle ? formatNewsDate(leadArticle) : null;

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar
        showCart={showCart}
        cartCount={totalItems}
        cartHref="/gio-hang"
      />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-800/75">
          <Link href="/home" className="hover:text-emerald-700">
            Trang chủ
          </Link>
          <span>&rsaquo;</span>
          <span className="font-semibold text-emerald-950">
            Tin tức &amp; Bài viết
          </span>
        </div>

        <div className="mb-8 border-b border-emerald-950/10 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Cập nhật &amp; chia sẻ
          </p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            TIN TỨC &amp; BÀI VIẾT
          </h1>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-emerald-950/10 bg-white p-8 text-sm text-emerald-900/70">
            Đang tải danh sách bài viết...
          </div>
        ) : !leadArticle ? (
          <div className="rounded-xl border border-emerald-950/10 bg-white p-8 text-center text-sm text-emerald-900/70">
            Chưa có bài viết nào.
          </div>
        ) : (
          <div className="space-y-8">
            <article className="group overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs transition hover:shadow-md">
              <Link
                href={`/tin-tuc/${encodeURIComponent(leadArticle.slug || String(leadArticle.id))}`}
                className="grid grid-cols-1 md:grid-cols-12"
              >
                {leadArticle.imageUrl && (
                  <div className="overflow-hidden bg-slate-100 md:col-span-7">
                    <img
                      src={uploadService.resolveImageUrl(leadArticle.imageUrl)}
                      alt={leadArticle.title}
                      className="aspect-16/10 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                )}

                <div
                  className={`flex flex-col justify-center p-6 sm:p-8 ${
                    leadArticle.imageUrl ? "md:col-span-5" : "md:col-span-12"
                  }`}
                >
                  {leadDateLabel && (
                    <span className="mb-2 text-xs font-semibold text-emerald-700">
                      {leadDateLabel}
                    </span>
                  )}

                  <h2 className="text-xl font-bold leading-snug text-emerald-950 transition-colors group-hover:text-emerald-700 sm:text-2xl">
                    {leadArticle.title}
                  </h2>

                  {leadArticle.summary && (
                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-emerald-900/75">
                      {leadArticle.summary}
                    </p>
                  )}

                  <span className="mt-5 inline-block text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Xem chi tiết &rarr;
                  </span>
                </div>
              </Link>
            </article>

            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {gridArticles.map(renderNewsCard)}
              </div>
            )}

            {moreArticles.length > 0 && (
              <div className="grid grid-cols-1 gap-6 border-t border-emerald-950/10 pt-8 md:grid-cols-3">
                {moreArticles.map(renderNewsCard)}
              </div>
            )}
          </div>
        )}
      </main>

      <HomeFooter />
    </div>
  );
}
