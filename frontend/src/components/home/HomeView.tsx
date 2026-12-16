"use client";

import { useEffect, useMemo, useState } from "react";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import { authService } from "@/services/authService";
import { isAdminUser } from "@/lib/auth";
import { useBannersQuery } from "@/hooks/useBanners";
import { useNewsQuery } from "@/hooks/useNews";
import { useSettingsQuery } from "@/hooks/useSettings";
import { useProductsQuery } from "@/hooks/useProducts";
import { uploadService } from "@/services/uploadService";
import { useCart } from "@/context/CartContext";
import HeroBannerSlider from "./HeroBannerSlider";
import CoreValuesAndReasonsSection from "./CoreValuesAndReasonsSection";
import FeaturedOfferingsSection, {
  FeaturedOfferingItem,
} from "./FeaturedOfferingsSection";
import BookingContactSection from "./BookingContactSection";
import TestimonialsAndNewsSection from "./TestimonialsAndNewsSection";
import FloatingContactAndLeadPopup from "./FloatingContactAndLeadPopup";

const DEFAULT_HOTLINE_PHONE = "0845628668";
const DEFAULT_ZALO_PHONE = "0845628668";
const DEFAULT_BANNER_INTERVAL_MS = 4500;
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

export default function HomeView() {
  const { totalItems, addItem } = useCart();
  const [, setCanManageAdmin] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("");

  const { data: banners = [] } = useBannersQuery();
  const { data: newsList = [] } = useNewsQuery();
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const { hotlinePhone, zaloPhone, showCart, bannerIntervalMs } =
    useMemo(() => {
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

      const rawInterval =
        settingByKey.get("banner_interval_ms") ??
        settingByKey.get("slider_interval_ms");
      const parsedInterval = rawInterval
        ? Number.parseInt(rawInterval, 10)
        : NaN;
      const resolvedInterval =
        Number.isFinite(parsedInterval) && parsedInterval >= 1500
          ? parsedInterval
          : DEFAULT_BANNER_INTERVAL_MS;

      return {
        hotlinePhone: hotlineItem?.value || DEFAULT_HOTLINE_PHONE,
        zaloPhone: zaloItem?.value || DEFAULT_ZALO_PHONE,
        showCart: resolvedShowCart,
        bannerIntervalMs: resolvedInterval,
      };
    }, [settings]);

  const { data: featuredProducts = [] } = useProductsQuery(
    { isActive: true, isFeatured: true },
    { enabled: showCart },
  );

  const offeringItems = useMemo<FeaturedOfferingItem[] | undefined>(() => {
    if (!showCart || featuredProducts.length === 0) {
      return undefined;
    }

    return featuredProducts.map((p) => {
      const numericPrice = toSafeNumber(p.price);
      const numericCompareAt =
        p.compareAtPrice !== undefined && p.compareAtPrice !== null
          ? toSafeNumber(p.compareAtPrice)
          : undefined;

      return {
        id: p.id,
        categoryId: p.categoryId,
        slug: p.slug,
        category: p.categoryName || "Sản phẩm nổi bật",
        title: p.title,
        summary:
          p.shortDescription ||
          "Sản phẩm chăm sóc & phục hồi chính hãng được khuyên dùng tại Spa.",
        price: formatPriceVnd(numericPrice),
        rawPrice: numericPrice,
        compareAtPrice: formatPriceVnd(numericCompareAt),
        thumbnailUrl: p.thumbnailUrl
          ? uploadService.resolveImageUrl(p.thumbnailUrl)
          : null,
        stockQuantity: p.stockQuantity,
      };
    });
  }, [showCart, featuredProducts]);

  useEffect(() => {
    setCanManageAdmin(authService.isAuthenticated() && isAdminUser());
  }, []);

  const handleSelectForBooking = (title: string) => {
    setSelectedSubject(title);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAddToCart = (item: FeaturedOfferingItem) => {
    const price = toSafeNumber(item.rawPrice);
    if (price <= 0) {
      handleSelectForBooking(item.title);
      return;
    }

    addItem({
      productId: item.id ?? item.slug,
      title: item.title,
      slug: item.slug,
      price,
      imageUrl: item.thumbnailUrl ?? null,
      quantity: 1,
      maxStock: item.stockQuantity ?? null,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar
        showCart={showCart}
        cartCount={totalItems}
        cartHref="/gio-hang"
      />

      <section className="w-full border-b border-emerald-950/10 bg-white">
        <HeroBannerSlider banners={banners} autoPlayMs={bannerIntervalMs} />
      </section>

      <CoreValuesAndReasonsSection />

      <FeaturedOfferingsSection
        showCart={showCart}
        items={offeringItems}
        onSelectForBooking={handleSelectForBooking}
        onAddToCart={handleAddToCart}
      />

      <BookingContactSection
        subject={selectedSubject}
        onSubjectChange={setSelectedSubject}
      />

      <TestimonialsAndNewsSection newsList={newsList} />

      <FloatingContactAndLeadPopup
        hotlinePhone={hotlinePhone}
        zaloPhone={zaloPhone}
      />

      <HomeFooter />
    </div>
  );
}
