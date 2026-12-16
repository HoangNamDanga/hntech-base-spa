"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useNewsQuery } from "@/hooks/useNews";
import { useSettingsQuery } from "@/hooks/useSettings";
import { NewsDto, newsService } from "@/services/newsService";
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

interface NewsDetailClientProps {
  slug: string;
}

function formatDate(raw?: string | null): string | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function NewsDetailClient({ slug }: NewsDetailClientProps) {
  const { totalItems } = useCart();
  const { data: newsList = [], isLoading: isListLoading } = useNewsQuery();
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });
  const [article, setArticle] = useState<NewsDto | null>(null);
  const [loadingArticle, setLoadingArticle] = useState(true);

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

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setArticle(null);
      setLoadingArticle(false);
      return;
    }

    setLoadingArticle(true);
    newsService
      .getBySlug(slug)
      .then((res) => {
        if (!cancelled) {
          setArticle(res && res.isActive !== false ? res : null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          const fallback =
            newsList.find(
              (item) =>
                item.isActive !== false &&
                (item.slug === slug || String(item.id) === slug),
            ) ?? null;
          setArticle(fallback);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingArticle(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug, newsList]);

  const relatedNews = useMemo(() => {
    return newsList
      .filter(
        (item) =>
          item.isActive !== false &&
          item.slug !== slug &&
          String(item.id) !== slug &&
          (!article || item.id !== article.id),
      )
      .slice(0, 3);
  }, [newsList, slug, article]);

  const isLoading = loadingArticle || (!article && isListLoading);
  const dateLabel = formatDate(article?.publishedAt || article?.createdAt);

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar
        showCart={showCart}
        cartCount={totalItems}
        cartHref="/gio-hang"
      />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="mb-6">
          <Link
            href="/home#news"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 hover:text-emerald-900"
          >
            &larr; Quay lại trang chủ
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-8 text-sm text-emerald-900/70">
            Đang tải nội dung bài viết...
          </div>
        ) : !article ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-8 text-center">
            <h1 className="text-xl font-bold text-emerald-950">
              Không tìm thấy bài viết
            </h1>
            <p className="mt-2 text-sm text-emerald-900/70">
              Bài viết có thể đã bị ẩn hoặc đường dẫn không tồn tại.
            </p>
            <Link
              href="/tin-tuc"
              className="mt-5 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-800"
            >
              Xem tất cả tin tức
            </Link>
          </div>
        ) : (
          <article className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-10">
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-medium text-emerald-700">
              <span>TIN TỨC &amp; KIẾN THỨC</span>
              {dateLabel && (
                <>
                  <span>•</span>
                  <span>{dateLabel}</span>
                </>
              )}
            </div>

            <h1 className="text-2xl font-bold leading-snug text-emerald-950 sm:text-3xl">
              {article.title}
            </h1>

            {article.summary && (
              <p className="mt-4 rounded-xl bg-emerald-50/70 p-4 text-sm font-medium leading-relaxed text-emerald-950/85">
                {article.summary}
              </p>
            )}

            <div
              className="mt-7 max-w-none text-sm leading-relaxed text-slate-800 sm:text-base [&_figcaption]:mt-1.5 [&_figcaption]:text-center [&_figcaption]:text-xs [&_figcaption]:italic [&_figcaption]:text-slate-500 [&_figure]:my-4 [&_h2]:mb-2.5 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-emerald-950 [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-emerald-950 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2.5 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: article.content || "" }}
            />
          </article>
        )}

        {relatedNews.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-lg font-bold text-emerald-950">
              Bài viết liên quan
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {relatedNews.map((item) => (
                <Link
                  key={item.id}
                  href={`/tin-tuc/${encodeURIComponent(item.slug || String(item.id))}`}
                  className="group overflow-hidden rounded-2xl border border-emerald-950/10 bg-white p-3.5 shadow-xs transition hover:shadow-md"
                >
                  {item.imageUrl && (
                    <div className="overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={uploadService.resolveImageUrl(item.imageUrl)}
                        alt={item.title}
                        className="aspect-16/10 w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <h3 className="mt-3 line-clamp-2 text-sm font-bold text-emerald-950 group-hover:text-emerald-700">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <HomeFooter />
    </div>
  );
}
