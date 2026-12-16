"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authService } from "@/services/authService";

interface AdminNavItem {
  href: string;
  label: string;
  requiresCart?: boolean;
  requiresNoCart?: boolean;
}

const ADMIN_ITEMS: AdminNavItem[] = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/banners", label: "Banner" },
  { href: "/admin/categories", label: "Danh mục" },
  { href: "/admin/products", label: "Sản phẩm", requiresCart: true },
  { href: "/admin/orders", label: "Đơn hàng", requiresCart: true },
  { href: "/admin/services", label: "Dịch vụ Spa", requiresNoCart: true },
  { href: "/admin/news", label: "Tin tức & Ưu đãi" },
  { href: "/admin/contacts", label: "Yêu cầu tư vấn & Đặt lịch" },
  { href: "/admin/users", label: "Quản lý người dùng" },
  { href: "/admin/settings", label: "Cài đặt hệ thống" },
];

// Sửa ở đây để bật tắt giỏ hàng
const showCart = process.env.NEXT_PUBLIC_FEATURE_CART !== "false";

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = ADMIN_ITEMS.filter((item) => {
    if (item.requiresCart && !showCart) return false;
    if (item.requiresNoCart && showCart) return false;
    return true;
  });

  const handleLogout = async () => {
    await authService.logout();
    router.replace("/login");
    router.refresh();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <Link
            href="/admin"
            className="group flex min-w-0 items-center gap-2.5"
          >
            <Image
              src="/logo-spa.jpg"
              alt="HNTech Spa"
              width={64}
              height={64}
              className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-cover shadow-2xs"
            />
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold tracking-tight text-slate-900 group-hover:text-[#0E98D8]">
                HNTech Spa
              </span>
              <span className="block truncate text-[11px] font-medium text-slate-400">
                Quản trị hệ thống
              </span>
            </div>
          </Link>

          <span className="rounded bg-[#EBF5FF] px-2 py-0.5 text-[11px] font-bold text-[#0E98D8]">
            CMS
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3.5">
          {visibleItems.map((item) => {
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#EBF5FF] font-semibold text-[#0E98D8]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-3.5">
          <Link
            href="/home"
            className="block rounded-lg border border-slate-200 px-3.5 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Xem trang chủ (/home)
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-lg bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
          >
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Mobile Topbar & Drawer */}
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/admin" className="text-sm font-bold text-[#0E98D8]">
            HNTech Admin CMS
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            {mobileOpen ? "Đóng" : "Menu"}
          </button>
        </div>

        {mobileOpen && (
          <div className="space-y-2 border-t border-slate-100 bg-white px-4 py-3">
            <div className="flex flex-col gap-1">
              {visibleItems.map((item) => {
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? "bg-[#EBF5FF] text-[#0E98D8]"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-t border-slate-100 pt-2.5">
              <Link
                href="/home"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-700"
              >
                Trang chủ
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600"
              >
                Đăng xuất
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
