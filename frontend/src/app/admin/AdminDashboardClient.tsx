"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { newsService } from "@/services/newsService";
import { bannerService, type BannerDto } from "@/services/bannerService";
import {
  ContactRequestDto,
  contactRequestService,
} from "@/services/contactRequestService";
import { productService, type ProductDto } from "@/services/productService";
import { orderService, type OrderDto } from "@/services/orderService";
import {
  serviceItemService,
  type ServiceItemDto,
} from "@/services/serviceItemService";

const ENV_FEATURE_CART = process.env.NEXT_PUBLIC_FEATURE_CART !== "false";

function formatMoney(amount?: number | null): string {
  const value =
    typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return `${value.toLocaleString("vi-VN")}đ`;
}

function getYearFromDate(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.getFullYear();
}

function getMonthFromDate(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.getMonth(); // 0..11
}

function extractArrayData<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as {
      items?: unknown;
      data?: unknown;
      results?: unknown;
      result?: unknown;
    };
    if (Array.isArray(obj.items)) return obj.items as T[];
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.results)) return obj.results as T[];
    if (obj.data && typeof obj.data === "object") {
      const nested = obj.data as { items?: unknown; results?: unknown };
      if (Array.isArray(nested.items)) return nested.items as T[];
      if (Array.isArray(nested.results)) return nested.results as T[];
    }
    if (Array.isArray(obj.result)) return obj.result as T[];
  }
  return [];
}

function getContactDate(c: ContactRequestDto): string | null | undefined {
  const raw = c as ContactRequestDto & {
    createdDate?: string | null;
    submittedAt?: string | null;
    updatedAt?: string | null;
  };
  return raw.createdAt ?? raw.createdDate ?? raw.submittedAt ?? raw.updatedAt;
}

function isOrderCancelled(status?: number | string | null): boolean {
  const key = String(status ?? "").toLowerCase();
  return key === "4" || key === "cancelled" || key === "canceled";
}

function isOrderCompleted(status?: number | string | null): boolean {
  const key = String(status ?? "").toLowerCase();
  return key === "3" || key === "completed";
}

export default function AdminDashboardClient() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<string>(String(currentYear));

  const [newsList, setNewsList] = useState<{ createdAt?: string | null }[]>([]);
  const [bannersList, setBannersList] = useState<BannerDto[]>([]);
  const [contactsList, setContactsList] = useState<ContactRequestDto[]>([]);

  // Dữ liệu khi bật giỏ hàng / đơn hàng (ENV_FEATURE_CART === true)
  const [productsList, setProductsList] = useState<ProductDto[]>([]);
  const [ordersList, setOrdersList] = useState<OrderDto[]>([]);

  // Dữ liệu khi tắt giỏ hàng / đơn hàng (ENV_FEATURE_CART === false) -> dùng ServiceItem
  const [serviceItemsList, setServiceItemsList] = useState<ServiceItemDto[]>(
    [],
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchDashboardData() {
      setLoading(true);
      try {
        if (ENV_FEATURE_CART) {
          const [newsRes, bannersRes, contactsRes, productsRes, ordersRes] =
            await Promise.allSettled([
              newsService.getAll(),
              bannerService.getAll(),
              contactRequestService.getAll(),
              productService.getAll(),
              orderService.getAll(),
            ]);

          if (!active) return;

          if (newsRes.status === "fulfilled") {
            setNewsList(
              extractArrayData<{ createdAt?: string | null }>(newsRes.value),
            );
          }
          if (bannersRes.status === "fulfilled") {
            setBannersList(extractArrayData<BannerDto>(bannersRes.value));
          }
          if (contactsRes.status === "fulfilled") {
            setContactsList(
              extractArrayData<ContactRequestDto>(contactsRes.value),
            );
          }
          if (productsRes.status === "fulfilled") {
            setProductsList(extractArrayData<ProductDto>(productsRes.value));
          }
          if (ordersRes.status === "fulfilled") {
            setOrdersList(extractArrayData<OrderDto>(ordersRes.value));
          }
        } else {
          const [newsRes, bannersRes, contactsRes, servicesRes] =
            await Promise.allSettled([
              newsService.getAll(),
              bannerService.getAll(),
              contactRequestService.getAll(),
              serviceItemService.getList(),
            ]);

          if (!active) return;

          if (newsRes.status === "fulfilled") {
            setNewsList(
              extractArrayData<{ createdAt?: string | null }>(newsRes.value),
            );
          }
          if (bannersRes.status === "fulfilled") {
            setBannersList(extractArrayData<BannerDto>(bannersRes.value));
          }
          if (contactsRes.status === "fulfilled") {
            setContactsList(
              extractArrayData<ContactRequestDto>(contactsRes.value),
            );
          }
          if (servicesRes.status === "fulfilled") {
            setServiceItemsList(
              extractArrayData<ServiceItemDto>(servicesRes.value),
            );
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchDashboardData();

    return () => {
      active = false;
    };
  }, []);

  const availableYears = useMemo(() => {
    const years = new Set<number>([
      currentYear,
      currentYear + 1,
      currentYear + 2,
    ]);
    const collect = (items: { createdAt?: string | null }[]) => {
      for (const item of items) {
        const y = getYearFromDate(item.createdAt);
        if (y) years.add(y);
      }
    };

    for (const c of contactsList) {
      const y = getYearFromDate(getContactDate(c));
      if (y) years.add(y);
    }
    collect(newsList);

    if (ENV_FEATURE_CART) {
      collect(ordersList);
      collect(productsList);
    } else {
      collect(serviceItemsList as unknown as { createdAt?: string | null }[]);
    }

    return Array.from(years).sort((a, b) => b - a);
  }, [
    currentYear,
    ordersList,
    contactsList,
    newsList,
    productsList,
    serviceItemsList,
  ]);

  const filteredContacts = useMemo(() => {
    if (selectedYear === "all") return contactsList;
    const targetYear = Number(selectedYear);
    return contactsList.filter(
      (c) => getYearFromDate(getContactDate(c)) === targetYear,
    );
  }, [contactsList, selectedYear]);

  const filteredNews = useMemo(() => {
    if (selectedYear === "all") return newsList;
    const targetYear = Number(selectedYear);
    return newsList.filter((n) => getYearFromDate(n.createdAt) === targetYear);
  }, [newsList, selectedYear]);

  const filteredOrders = useMemo(() => {
    if (!ENV_FEATURE_CART) return [];
    if (selectedYear === "all") return ordersList;
    const targetYear = Number(selectedYear);
    return ordersList.filter(
      (o) => getYearFromDate(o.createdAt) === targetYear,
    );
  }, [ordersList, selectedYear]);

  const filteredProducts = useMemo(() => {
    if (!ENV_FEATURE_CART) return [];
    if (selectedYear === "all") return productsList;
    const targetYear = Number(selectedYear);
    return productsList.filter(
      (p) => getYearFromDate(p.createdAt) === targetYear,
    );
  }, [productsList, selectedYear]);

  const filteredServiceItems = useMemo(() => {
    if (ENV_FEATURE_CART) return [];
    if (selectedYear === "all") return serviceItemsList;
    const targetYear = Number(selectedYear);
    const itemsWithDate = serviceItemsList.filter((s) => {
      const raw = s as ServiceItemDto & { createdAt?: string | null };
      const y = getYearFromDate(raw.createdAt);
      return y === targetYear;
    });
    return itemsWithDate.length > 0 ? itemsWithDate : serviceItemsList;
  }, [serviceItemsList, selectedYear]);

  const orderMetrics = useMemo(() => {
    let validRevenue = 0;
    let completedCount = 0;
    let cancelledCount = 0;
    let pendingCount = 0;

    for (const o of filteredOrders) {
      if (isOrderCancelled(o.status)) {
        cancelledCount++;
        continue;
      }
      validRevenue += Number(o.totalAmount ?? 0);
      if (isOrderCompleted(o.status)) {
        completedCount++;
      } else {
        pendingCount++;
      }
    }

    return {
      totalOrders: filteredOrders.length,
      validRevenue,
      completedCount,
      pendingCount,
      cancelledCount,
    };
  }, [filteredOrders]);

  const inventoryMetrics = useMemo(() => {
    let totalStock = 0;
    let lowStockCount = 0;
    for (const p of productsList) {
      const stock = Number(p.stockQuantity ?? 0);
      totalStock += stock;
      if (stock <= 5) lowStockCount++;
    }
    return { totalStock, lowStockCount };
  }, [productsList]);

  const processedStats = useMemo(() => {
    const total = filteredContacts.length;
    const processed = filteredContacts.filter((c) =>
      Boolean(c.isProcessed),
    ).length;
    const pending = total - processed;
    const rate = total > 0 ? Math.round((processed / total) * 100) : 0;
    return { total, processed, pending, rate };
  }, [filteredContacts]);

  const stats = useMemo(() => {
    if (ENV_FEATURE_CART) {
      return [
        {
          label: "Sản phẩm & Dịch vụ",
          value:
            selectedYear === "all"
              ? productsList.length
              : filteredProducts.length,
          href: "/admin/products",
          desc: `Tổng tồn kho hiện tại: ${inventoryMetrics.totalStock} sp`,
          color: "#0E98D8",
        },
        {
          label: "Đơn hàng",
          value: filteredOrders.length,
          href: "/admin/orders",
          desc: `Hoàn thành: ${orderMetrics.completedCount} • Đang xử lý: ${orderMetrics.pendingCount}`,
          color: "#10B981",
        },
        {
          label: "Liên hệ tư vấn",
          value: filteredContacts.length,
          href: "/admin/contacts",
          desc: "Khách đặt lịch & tư vấn Spa",
          color: "#F59E0B",
        },
        {
          label: "Tin tức & Ưu đãi",
          value: filteredNews.length,
          href: "/admin/news",
          desc: "Bài viết chăm sóc da & khuyến mãi",
          color: "#6366F1",
        },
        {
          label: "Banner",
          value: bannersList.length,
          href: "/admin/banners",
          desc: "Ảnh bìa & chiến dịch trang chủ",
          color: "#EC4899",
        },
      ];
    }

    return [
      {
        label: "Dịch vụ Spa",
        value: serviceItemsList.length,
        href: "/admin/services",
        desc: `Danh mục dịch vụ / liệu trình đang phục vụ`,
        color: "#0E98D8",
      },
      {
        label: "Liên hệ tư vấn",
        value: filteredContacts.length,
        href: "/admin/contacts",
        desc: `Đã xử lý: ${processedStats.processed} • Chờ xử lý: ${processedStats.pending}`,
        color: "#10B981",
      },
      {
        label: "Tin tức & Ưu đãi",
        value: filteredNews.length,
        href: "/admin/news",
        desc: "Bài viết chăm sóc da & khuyến mãi",
        color: "#6366F1",
      },
      {
        label: "Banner",
        value: bannersList.length,
        href: "/admin/banners",
        desc: "Ảnh bìa & chiến dịch trang chủ",
        color: "#EC4899",
      },
    ];
  }, [
    selectedYear,
    productsList.length,
    filteredProducts.length,
    inventoryMetrics.totalStock,
    filteredOrders.length,
    orderMetrics.completedCount,
    orderMetrics.pendingCount,
    filteredContacts.length,
    filteredNews.length,
    bannersList.length,
    serviceItemsList.length,
    processedStats.processed,
    processedStats.pending,
  ]);

  const maxStatValue = useMemo(() => {
    return Math.max(1, ...stats.map((s) => s.value));
  }, [stats]);

  const monthlySeries = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, idx) => ({
      monthLabel: `T${idx + 1}`,
      ordersCount: 0,
      revenue: 0,
      contactsCount: 0,
    }));

    if (ENV_FEATURE_CART) {
      for (const o of filteredOrders) {
        const m = getMonthFromDate(o.createdAt);
        if (m !== null && months[m]) {
          months[m].ordersCount += 1;
          if (!isOrderCancelled(o.status)) {
            months[m].revenue += Number(o.totalAmount ?? 0);
          }
        }
      }
    }

    for (const c of filteredContacts) {
      const m = getMonthFromDate(getContactDate(c));
      if (m !== null && months[m]) {
        months[m].contactsCount += 1;
      }
    }

    return months;
  }, [filteredOrders, filteredContacts]);

  const maxMonthlyRevenue = useMemo(() => {
    return Math.max(1, ...monthlySeries.map((m) => m.revenue));
  }, [monthlySeries]);

  const maxMonthlyOrders = useMemo(() => {
    return Math.max(1, ...monthlySeries.map((m) => m.ordersCount));
  }, [monthlySeries]);

  const maxMonthlyContacts = useMemo(() => {
    return Math.max(1, ...monthlySeries.map((m) => m.contactsCount));
  }, [monthlySeries]);

  const sourceBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of filteredContacts) {
      const key = (c.trafficSource || "Website").trim() || "Website";
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredContacts]);

  const campaignBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of filteredContacts) {
      const key = (c.utmCampaign || "Không gắn UTM").trim() || "Không gắn UTM";
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [filteredContacts]);

  const sourceColors = ["#0E98D8", "#2563EB", "#10B981", "#F59E0B", "#8B5CF6"];

  return (
    <div className="space-y-6">
      {/* Header + Bộ lọc theo năm */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Tổng quan quản trị HNTech Spa
          </h2>
          <p className="text-sm text-slate-500">
            {ENV_FEATURE_CART
              ? "Theo dõi đơn hàng, doanh thu sản phẩm/dịch vụ, yêu cầu tư vấn và nội dung website"
              : "Theo dõi danh mục dịch vụ Spa, yêu cầu đặt lịch tư vấn và hiệu quả chiến dịch"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
            <label
              htmlFor="dashboard-year-filter"
              className="text-xs font-semibold text-slate-600"
            >
              Năm thống kê:
            </label>
            <select
              id="dashboard-year-filter"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="cursor-pointer bg-transparent text-xs font-bold text-[#0E98D8] focus:outline-none"
            >
              <option value="all">Tất cả các năm</option>
              {availableYears.map((yr) => (
                <option key={yr} value={String(yr)}>
                  Năm {yr}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/home"
            className="inline-flex items-center rounded-lg bg-[#0E98D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0c82b9]"
          >
            Mở trang chủ
          </Link>
        </div>
      </div>

      {/* Dải KPI rẽ nhánh theo ENV_FEATURE_CART */}
      {ENV_FEATURE_CART ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-white p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Doanh thu đơn hàng{" "}
              {selectedYear === "all" ? "(Tất cả)" : `(Năm ${selectedYear})`}
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {loading ? "..." : formatMoney(orderMetrics.validRevenue)}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              Tính trên các đơn hợp lệ (không bao gồm đơn đã hủy)
            </p>
          </div>

          <div className="rounded-xl border border-sky-200/80 bg-gradient-to-br from-sky-50/90 to-white p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E98D8]">
              Tình trạng đơn hàng
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "..." : `${orderMetrics.totalOrders} đơn`}
              </p>
              {!loading && orderMetrics.cancelledCount > 0 && (
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
                  {orderMetrics.cancelledCount} đã hủy
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {orderMetrics.completedCount} hoàn thành •{" "}
              {orderMetrics.pendingCount} chờ / đang giao
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 to-white p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Tồn kho &amp; Cảnh báo sắp hết
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "..." : `${inventoryMetrics.totalStock} sản phẩm`}
              </p>
              {!loading && inventoryMetrics.lowStockCount > 0 && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  {inventoryMetrics.lowStockCount} mã &le; 5
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Tổng số lượng tồn kho trên {productsList.length} sản phẩm/gói dịch
              vụ
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-sky-200/80 bg-gradient-to-br from-sky-50/90 to-white p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E98D8]">
              Danh mục dịch vụ (ServiceItems)
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {loading ? "..." : `${serviceItemsList.length} dịch vụ`}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              Liệu trình &amp; dịch vụ Spa đang triển khai trên hệ thống
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-white p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Yêu cầu đặt lịch &amp; tư vấn{" "}
              {selectedYear === "all" ? "(Tất cả)" : `(Năm ${selectedYear})`}
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <p className="text-2xl font-extrabold text-slate-900">
                {loading ? "..." : `${processedStats.total} yêu cầu`}
              </p>
              {!loading && processedStats.pending > 0 && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  {processedStats.pending} chờ gọi
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Đã liên hệ / xử lý: {processedStats.processed} yêu cầu (
              {processedStats.rate}%)
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 to-white p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Nội dung &amp; chiến dịch hiển thị
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {loading
                ? "..."
                : `${bannersList.length} banner • ${filteredNews.length} bài`}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">
              Chế độ đặt lịch/tư vấn dịch vụ (không dùng giỏ hàng/đơn hàng)
            </p>
          </div>
        </div>
      )}

      {/* Các thẻ thống kê phân hệ */}
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          ENV_FEATURE_CART ? "lg:grid-cols-5" : "lg:grid-cols-4"
        }`}
      >
        {stats.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-[#0E98D8]"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600">{item.label}</p>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {loading ? "..." : item.value}
            </p>
            <p className="mt-2 text-xs text-slate-400">{item.desc}</p>
          </Link>
        ))}
      </div>

      {/* Biểu đồ 12 tháng rẽ nhánh theo ENV_FEATURE_CART */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {ENV_FEATURE_CART
                ? "Biểu đồ doanh thu & đơn hàng theo tháng "
                : "Biểu đồ yêu cầu đặt lịch & tư vấn theo tháng "}
              {selectedYear === "all"
                ? "(Tổng hợp các năm)"
                : `(Năm ${selectedYear})`}
            </h3>
            <p className="text-xs text-slate-500">
              {ENV_FEATURE_CART
                ? "So sánh doanh thu hợp lệ (VNĐ) và số lượng đơn hàng từng tháng (T1 – T12)"
                : "Theo dõi số lượng khách đăng ký đặt lịch / tư vấn dịch vụ từng tháng (T1 – T12)"}
            </p>
          </div>
          {ENV_FEATURE_CART ? (
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0E98D8]" />
                Doanh thu (VNĐ)
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                Số đơn hàng
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                Số yêu cầu tư vấn / đặt lịch
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <div className="flex h-52 w-12 shrink-0 flex-col justify-between pb-8 text-right text-[11px] text-slate-500">
            {[1, 0.75, 0.5, 0.25, 0].map((ratio) => {
              if (ENV_FEATURE_CART) {
                const val = Math.round(maxMonthlyRevenue * ratio);
                const label =
                  val >= 1_000_000
                    ? `${(val / 1_000_000).toFixed(1)}tr`
                    : val >= 1_000
                      ? `${Math.round(val / 1_000)}k`
                      : `${val}`;
                return <span key={ratio}>{label}</span>;
              }
              const val = Math.round(maxMonthlyContacts * ratio);
              return <span key={ratio}>{val}</span>;
            })}
          </div>

          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-44 flex-col justify-between">
              {[0, 1, 2, 3, 4].map((line) => (
                <div
                  key={line}
                  className="w-full border-b border-dashed border-slate-200"
                />
              ))}
            </div>

            <div className="relative z-10 grid h-52 grid-cols-12 items-end gap-1.5 sm:gap-3">
              {monthlySeries.map((m) => {
                if (ENV_FEATURE_CART) {
                  const revenueHeightPct =
                    m.revenue > 0
                      ? Math.max(
                          10,
                          Math.round((m.revenue / maxMonthlyRevenue) * 100),
                        )
                      : 2;

                  const ordersHeightPct =
                    m.ordersCount > 0
                      ? Math.max(
                          10,
                          Math.round((m.ordersCount / maxMonthlyOrders) * 100),
                        )
                      : 2;

                  return (
                    <div
                      key={m.monthLabel}
                      title={`${m.monthLabel}: Doanh thu ${formatMoney(m.revenue)} | ${m.ordersCount} đơn hàng | ${m.contactsCount} liên hệ`}
                      className="group flex h-full flex-col items-center justify-end"
                    >
                      <div className="mb-1 h-4 text-[11px] font-bold text-emerald-600">
                        {m.ordersCount > 0 ? `${m.ordersCount} đơn` : ""}
                      </div>

                      <div className="flex h-36 w-full items-end justify-center gap-1">
                        <div
                          className={`w-1/2 max-w-[18px] rounded-t-sm transition-all duration-300 ${
                            m.revenue > 0
                              ? "bg-[#0E98D8] group-hover:bg-[#0c82b9]"
                              : "bg-slate-200/80"
                          }`}
                          style={{ height: `${revenueHeightPct}%` }}
                        />
                        <div
                          className={`w-1/2 max-w-[18px] rounded-t-sm transition-all duration-300 ${
                            m.ordersCount > 0
                              ? "bg-emerald-500 group-hover:bg-emerald-600"
                              : "bg-slate-200/80"
                          }`}
                          style={{ height: `${ordersHeightPct}%` }}
                        />
                      </div>

                      <div className="mt-2 text-center leading-tight">
                        <div className="text-[11px] font-semibold text-slate-700">
                          {m.monthLabel}
                        </div>
                        <div className="h-3.5 text-[10px] text-slate-400">
                          {m.contactsCount > 0 ? `${m.contactsCount} lh` : ""}
                        </div>
                      </div>
                    </div>
                  );
                }

                const contactsHeightPct =
                  m.contactsCount > 0
                    ? Math.max(
                        12,
                        Math.round(
                          (m.contactsCount / maxMonthlyContacts) * 100,
                        ),
                      )
                    : 3;

                return (
                  <div
                    key={m.monthLabel}
                    title={`${m.monthLabel}: ${m.contactsCount} yêu cầu đặt lịch / tư vấn`}
                    className="group flex h-full flex-col items-center justify-end"
                  >
                    <div className="mb-1 h-4 text-[11px] font-bold text-emerald-600">
                      {m.contactsCount > 0 ? `${m.contactsCount}` : ""}
                    </div>

                    <div className="flex h-36 w-full items-end justify-center">
                      <div
                        className={`w-3/5 max-w-[24px] rounded-t-sm transition-all duration-300 ${
                          m.contactsCount > 0
                            ? "bg-emerald-500 group-hover:bg-emerald-600"
                            : "bg-slate-200/80"
                        }`}
                        style={{ height: `${contactsHeightPct}%` }}
                      />
                    </div>

                    <div className="mt-2 text-center leading-tight">
                      <div className="text-[11px] font-semibold text-slate-700">
                        {m.monthLabel}
                      </div>
                      <div className="h-3.5 text-[10px] text-slate-400">
                        {m.contactsCount > 0 ? "lead" : ""}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Hàng biểu đồ chi tiết 2 cột */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Tổng quan dữ liệu hệ thống
              </h3>
              <p className="text-xs text-slate-500">
                So sánh số lượng bản ghi giữa các phân hệ quản trị
              </p>
            </div>
            <span className="rounded-full bg-[#EBF5FF] px-3 py-1 text-xs font-semibold text-[#0E98D8]">
              {loading ? "Đang tải..." : "Trực tiếp"}
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 500 230"
              className="h-56 w-full min-w-[380px]"
              role="img"
              aria-label="Biểu đồ tổng quan dữ liệu"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = 175 - ratio * 145;
                const tickVal = Math.round(maxStatValue * ratio);
                return (
                  <g key={idx}>
                    <line
                      x1={42}
                      y1={y}
                      x2={486}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={34}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748B"
                    >
                      {tickVal}
                    </text>
                  </g>
                );
              })}

              {stats.map((item, idx) => {
                const barWidth = 48;
                const gap = stats.length <= 4 ? 54 : 36;
                const x = 58 + idx * (barWidth + gap);
                const val = loading ? 0 : item.value;
                const barHeight = Math.max(
                  val > 0 ? 8 : 2,
                  (val / maxStatValue) * 145,
                );
                const y = 175 - barHeight;
                const shortLabel =
                  item.label === "Sản phẩm & Dịch vụ"
                    ? "Sản phẩm"
                    : item.label === "Dịch vụ Spa"
                      ? "Dịch vụ"
                      : item.label === "Liên hệ tư vấn"
                        ? "Liên hệ"
                        : item.label === "Tin tức & Ưu đãi"
                          ? "Tin tức"
                          : item.label;

                return (
                  <g key={item.label}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={8}
                      fill={item.color}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 7}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#0F172A"
                    >
                      {loading ? "…" : val}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={196}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="500"
                      fill="#475569"
                    >
                      {shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <span>
              Tỷ lệ xử lý liên hệ tư vấn:{" "}
              <strong className="text-slate-900">{processedStats.rate}%</strong>{" "}
              ({processedStats.processed}/{processedStats.total})
            </span>
            <span className="font-medium text-amber-600">
              Chờ xử lý: {processedStats.pending}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Nguồn truy cập &amp; Chiến dịch UTM
              </h3>
              <p className="text-xs text-slate-500">
                Phân bổ khách đặt lịch từ Facebook Ads, Google Ads, Website
              </p>
            </div>
            <Link
              href="/admin/contacts"
              className="text-xs font-semibold text-[#0E98D8] hover:underline"
            >
              Xem chi tiết →
            </Link>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Đang tổng hợp dữ liệu liên hệ...
            </p>
          ) : sourceBreakdown.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Chưa có dữ liệu liên hệ trong giai đoạn này.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="space-y-3">
                {sourceBreakdown.map((src, idx) => {
                  const pct =
                    processedStats.total > 0
                      ? Math.round((src.count / processedStats.total) * 100)
                      : 0;
                  const color = sourceColors[idx % sourceColors.length];

                  return (
                    <div key={src.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">
                          {src.name}
                        </span>
                        <span className="font-medium text-slate-600">
                          {src.count} lead ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(pct, 6)}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-700">
                  Top chiến dịch (UTM Campaign)
                </p>
                <div className="flex flex-wrap gap-2">
                  {campaignBreakdown.map((camp) => (
                    <span
                      key={camp.name}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                    >
                      <span className="font-medium">{camp.name}</span>
                      <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#0E98D8]">
                        {camp.count}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Khối danh sách nhanh dịch vụ Spa khi tắt giỏ hàng */}
      {!ENV_FEATURE_CART && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Danh mục dịch vụ đang phục vụ (ServiceItems)
              </h3>
              <p className="text-xs text-slate-500">
                Hiển thị các dịch vụ / liệu trình Spa lấy từ
                `serviceItemService`
              </p>
            </div>
            <Link
              href="/admin/services"
              className="text-xs font-semibold text-[#0E98D8] hover:underline"
            >
              Quản lý dịch vụ →
            </Link>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Đang tải danh sách dịch vụ...
            </p>
          ) : filteredServiceItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Chưa có dịch vụ nào trong danh mục.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredServiceItems.slice(0, 6).map((item, idx) => {
                const record = item as ServiceItemDto & {
                  id?: number | string;
                  name?: string;
                  title?: string;
                  price?: number | null;
                  durationMinutes?: number | null;
                };
                const title =
                  record.name || record.title || `Dịch vụ #${idx + 1}`;
                return (
                  <div
                    key={String(record.id ?? idx)}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {title}
                      </p>
                      {typeof record.price === "number" && (
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                          {formatMoney(record.price)}
                        </span>
                      )}
                    </div>
                    {typeof record.durationMinutes === "number" && (
                      <p className="mt-1.5 text-xs text-slate-500">
                        Thời lượng: {record.durationMinutes} phút
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
