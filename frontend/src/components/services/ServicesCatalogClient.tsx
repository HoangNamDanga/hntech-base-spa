"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";
import { useServiceItemsQuery } from "@/hooks/useServiceItems";
import { useSettingsQuery } from "@/hooks/useSettings";
import { uploadService } from "@/services/uploadService";
import { useCart } from "@/context/CartContext";

const DEFAULT_HOTLINE_PHONE = "0845628668";
const DEFAULT_ZALO_PHONE = "0845628668";

function formatPriceVnd(price?: number | null): string | undefined {
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    return undefined;
  }
  return `${price.toLocaleString("vi-VN")}đ`;
}

export default function ServicesCatalogClient() {
  const router = useRouter();
  const { totalItems } = useCart();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: rawServices = [], isLoading } = useServiceItemsQuery({
    isActive: true,
  });
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const services = useMemo(() => {
    return [...rawServices]
      .filter((item) => item.isActive !== false)
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  }, [rawServices]);

  const { hotlinePhone, zaloPhone } = useMemo(() => {
    const hotlineItem = settings.find(
      (s) =>
        s.key?.toLowerCase().includes("hotline") ||
        s.key?.toLowerCase().includes("phone"),
    );
    const zaloItem = settings.find((s) =>
      s.key?.toLowerCase().includes("zalo"),
    );

    return {
      hotlinePhone: hotlineItem?.value || DEFAULT_HOTLINE_PHONE,
      zaloPhone: zaloItem?.value || DEFAULT_ZALO_PHONE,
    };
  }, [settings]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of services) {
      const cat = (item.categoryTitle || "").trim();
      if (cat) set.add(cat);
    }
    return Array.from(set);
  }, [services]);

  const filteredServices = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return services.filter((item) => {
      const cat = (item.categoryTitle || "").trim();
      if (selectedCategory !== "all" && cat !== selectedCategory) return false;
      if (!keyword) return true;
      return (
        item.title?.toLowerCase().includes(keyword) ||
        item.shortDescription?.toLowerCase().includes(keyword) ||
        cat.toLowerCase().includes(keyword)
      );
    });
  }, [services, search, selectedCategory]);

  const handleBookService = (title: string) => {
    router.push(`/home?subject=${encodeURIComponent(title)}#contact`);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar showCart={true} cartCount={totalItems} cartHref="/gio-hang" />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-800/75">
          <Link href="/home" className="hover:text-emerald-700">
            Trang chủ
          </Link>
          <span>&rsaquo;</span>
          <span className="font-semibold text-emerald-950">Dịch vụ Spa</span>
        </div>

        <div className="mb-8 border-b border-emerald-950/10 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Liệu trình chăm sóc &amp; trị liệu
          </p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            DỊCH VỤ SPA CHUYÊN SÂU
          </h1>
          <p className="mt-1 text-sm text-emerald-900/75">
            Các gói chăm sóc da, phục hồi và thư giãn chuẩn y khoa tại HNTech
            Spa
          </p>
        </div>

        <div className="mb-8 space-y-4 rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm dịch vụ chăm sóc da, trị liệu, thư giãn..."
            className="w-full rounded-lg border border-emerald-950/15 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
          />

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
                Tất cả ({services.length})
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

        {isLoading ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center text-sm text-emerald-900/70">
            Đang tải danh sách dịch vụ...
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-emerald-900/70">
            Không tìm thấy dịch vụ phù hợp.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {filteredServices.map((service) => {
              const imgUrl = service.imageUrl
                ? uploadService.resolveImageUrl(service.imageUrl)
                : null;
              const hasDiscount =
                typeof service.discountPrice === "number" &&
                service.discountPrice > 0 &&
                typeof service.price === "number" &&
                service.discountPrice < service.price;
              const finalPriceLabel = formatPriceVnd(
                hasDiscount ? service.discountPrice : service.price,
              );
              const originalPriceLabel = hasDiscount
                ? formatPriceVnd(service.price)
                : undefined;

              return (
                <div
                  key={service.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-950/10 bg-white shadow-xs transition hover:shadow-md"
                >
                  <div>
                    {imgUrl && (
                      <Link
                        href={`/dich-vu/${encodeURIComponent(service.slug)}`}
                        className="block aspect-4/3 w-full overflow-hidden border-b border-emerald-950/10 bg-slate-50"
                      >
                        <img
                          src={imgUrl}
                          alt={service.title}
                          className="h-full w-full object-cover transition duration-300 hover:scale-105"
                        />
                      </Link>
                    )}

                    <div className="p-6 pb-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                          {service.categoryTitle || "Dịch vụ Spa"}
                        </span>
                        {service.durationOrUnit && (
                          <span className="inline-block rounded-md bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                            {service.durationOrUnit}
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/dich-vu/${encodeURIComponent(service.slug)}`}
                      >
                        <h2 className="mt-3 text-lg font-bold text-emerald-950 transition-colors hover:text-emerald-700">
                          {service.title}
                        </h2>
                      </Link>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-emerald-900/75">
                        {service.shortDescription ||
                          "Liệu trình chăm sóc chuyên sâu được thiết kế phù hợp với từng tình trạng da."}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 pt-5">
                    <div className="border-t border-emerald-950/10 pt-4">
                      {finalPriceLabel && (
                        <div className="mb-3 flex items-baseline justify-between gap-2">
                          <span className="text-xs font-medium text-emerald-900/65">
                            Chi phí liệu trình
                          </span>
                          <div className="flex items-baseline gap-2">
                            {originalPriceLabel && (
                              <span className="text-xs text-slate-400 line-through">
                                {originalPriceLabel}
                              </span>
                            )}
                            <span className="text-base font-extrabold text-emerald-800">
                              {finalPriceLabel}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dich-vu/${encodeURIComponent(service.slug)}`}
                          className="flex-1 rounded-lg border border-emerald-800/25 px-3 py-2 text-center text-xs font-bold text-emerald-950 transition hover:bg-emerald-50"
                        >
                          Chi tiết
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleBookService(service.title)}
                          className="flex-1 cursor-pointer rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
                        >
                          Đặt lịch ngay
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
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
