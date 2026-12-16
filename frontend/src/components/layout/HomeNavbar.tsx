"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { authService } from "@/services/authService";
import { getStoredAccessToken } from "@/services/apiClient";
import { decodeJwtPayload, isAdminUser } from "@/lib/auth";
import { useCart } from "@/context/CartContext";

const ENV_FEATURE_CART = process.env.NEXT_PUBLIC_FEATURE_CART !== "false";

export interface HomeNavbarProps {
  showCart?: boolean;
  cartCount?: number;
  cartHref?: string;
  onCartClick?: () => void;
}

export default function HomeNavbar({
  showCart = ENV_FEATURE_CART,
  cartCount,
  cartHref = "/gio-hang",
  onCartClick,
}: HomeNavbarProps) {
  const { totalItems } = useCart();
  const isCartEnabled = Boolean(showCart) && ENV_FEATURE_CART;
  const resolvedCartCount = cartCount ?? totalItems;

  const navItems = [
    { label: "Trang chủ", href: "/home" },
    { label: "Giới thiệu", href: "/home#about" },
    ...(!isCartEnabled ? [{ label: "Dịch vụ Spa", href: "/dich-vu" }] : []),
    ...(isCartEnabled ? [{ label: "Sản phẩm", href: "/san-pham" }] : []),
    { label: "Tin tức & Ưu đãi", href: "/tin-tuc" },
    { label: "Tuyển dụng", href: "/tuyen-dung" },
    { label: "Liên hệ", href: "/lien-he" },
  ];

  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const syncAuthState = () => {
      const loggedIn = authService.isAuthenticated();
      setIsLoggedIn(loggedIn);
      setIsAdmin(loggedIn && isAdminUser());

      const token = getStoredAccessToken();
      if (loggedIn && token) {
        const payload = decodeJwtPayload(token);
        setUsername(payload?.name || "Tài khoản");
      } else {
        setUsername(null);
      }
    };

    syncAuthState();
    window.addEventListener("storage", syncAuthState);
    return () => window.removeEventListener("storage", syncAuthState);
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    setIsLoggedIn(false);
    setIsAdmin(false);
    setUsername(null);
    setMobileMenuOpen(false);
    router.push("/home");
    router.refresh();
  };

  const renderNavLink = (
    item: { label: string; href: string },
    className: string,
    onClick?: () => void,
  ) => {
    if (item.href.startsWith("/")) {
      return (
        <Link
          key={item.label}
          href={item.href}
          onClick={onClick}
          className={className}
        >
          {item.label}
        </Link>
      );
    }

    return (
      <a
        key={item.label}
        href={item.href}
        onClick={onClick}
        className={className}
      >
        {item.label}
      </a>
    );
  };

  const renderCartButton = (compact = false) => {
    if (!isCartEnabled) return null;

    const normalizedCount = Math.max(0, resolvedCartCount);
    const badgeLabel = normalizedCount > 99 ? "99+" : String(normalizedCount);

    const content = (
      <span
        className={`relative inline-flex items-center justify-center rounded-lg border border-emerald-900/15 bg-emerald-50/70 text-emerald-950 transition hover:border-emerald-700/35 hover:bg-emerald-100/80 ${
          compact ? "h-8 w-9" : "h-9 w-10"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <circle cx="9" cy="20" r="1.5" />
          <circle cx="18" cy="20" r="1.5" />
          <path d="M2.5 3h2.3l2.2 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.5L21.5 7H6.1" />
        </svg>
        <span className="absolute -right-1.5 -top-1.5 flex min-w-4.5 items-center justify-center rounded-full bg-emerald-700 px-1 text-[10px] font-bold leading-4 text-white shadow-2xs">
          {badgeLabel}
        </span>
      </span>
    );

    if (onCartClick) {
      return (
        <button
          type="button"
          onClick={onCartClick}
          aria-label={`Giỏ hàng (${normalizedCount} sản phẩm)`}
          title="Giỏ hàng"
          className="inline-flex cursor-pointer items-center"
        >
          {content}
        </button>
      );
    }

    return (
      <Link
        href={cartHref}
        aria-label={`Giỏ hàng (${normalizedCount} sản phẩm)`}
        title="Giỏ hàng"
        className="inline-flex items-center"
      >
        {content}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-emerald-950/10 bg-white/95 backdrop-blur">
      {/* Topbar thông tin & tác vụ nhanh */}
      <div className="bg-[#083622] text-xs text-emerald-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <p className="truncate font-medium text-emerald-50/95">
            HNTech Spa – Chăm sóc da &amp; Trị liệu thư giãn tại Hà Nội
          </p>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <a
              href="tel:0845628668"
              className="hidden whitespace-nowrap font-semibold text-amber-300 transition hover:text-amber-200 md:inline"
            >
              Hotline: 0845 628 668
            </a>
            <a
              href="/home#contact"
              className="whitespace-nowrap rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400"
            >
              Đặt lịch
            </a>
            <a
              href="/home#about"
              className="hidden whitespace-nowrap rounded-md bg-amber-500/90 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400 sm:inline-block"
            >
              Hệ thống Spa
            </a>
          </div>
        </div>
      </div>

      {/* Thanh điều hướng chính */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Logo */}
        <Link
          href="/home"
          className="group flex shrink-0 items-center gap-2.5 text-base font-extrabold tracking-tight text-emerald-950"
        >
          <Image
            src="/logo-spa.jpg"
            alt="HNTech Spa"
            width={64}
            height={64}
            className="h-10 w-10 shrink-0 rounded-full border border-emerald-900/15 bg-white object-cover shadow-2xs"
          />
          <div className="leading-tight">
            <span className="block text-emerald-950 transition group-hover:text-emerald-700">
              HNTech Spa
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-700/80">
              Spa &amp; Wellness
            </span>
          </div>
        </Link>

        {/* Điều hướng chính */}
        <nav className="hidden items-center gap-5 text-sm font-semibold text-emerald-950/85 lg:flex xl:gap-6">
          {navItems.map((item) =>
            renderNavLink(
              item,
              "whitespace-nowrap py-1 transition hover:text-emerald-700",
            ),
          )}
        </nav>

        {/* CTA, Giỏ hàng & Khu vực tài khoản */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {renderCartButton(false)}

          <a
            href="/home#contact"
            className="whitespace-nowrap rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-800"
          >
            Đặt lịch ngay
          </a>

          {isAdmin && (
            <Link
              href="/admin"
              className="whitespace-nowrap rounded-lg border border-emerald-900/15 px-3 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-50"
            >
              Admin CMS
            </Link>
          )}

          {isLoggedIn ? (
            <>
              <span className="max-w-28 truncate whitespace-nowrap rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                {username}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link
                href="/register"
                className="whitespace-nowrap rounded-lg border border-emerald-900/15 px-3 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-50"
              >
                Đăng ký
              </Link>
              <Link
                href="/login"
                className="whitespace-nowrap rounded-lg border border-emerald-700/25 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100"
              >
                Đăng nhập
              </Link>
            </>
          )}
        </div>

        {/* Nút menu mobile / tablet */}
        <div className="flex items-center gap-2 lg:hidden">
          {renderCartButton(true)}
          <a
            href="/home#contact"
            className="whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Đặt lịch
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Mở menu"
            className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-950"
          >
            {mobileMenuOpen ? "Đóng" : "Menu"}
          </button>
        </div>
      </div>

      {/* Menu mobile / tablet */}
      {mobileMenuOpen && (
        <div className="space-y-3 border-t border-emerald-900/10 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5 text-sm font-medium text-emerald-950/90">
            {navItems.map((item) =>
              renderNavLink(
                item,
                "rounded-lg px-2.5 py-2 transition hover:bg-emerald-50 hover:text-emerald-700",
                () => setMobileMenuOpen(false),
              ),
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-emerald-900/10 pt-3">
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-950"
              >
                Admin CMS
              </Link>
            )}
            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600"
              >
                Đăng xuất ({username})
              </button>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-emerald-900/15 px-3 py-1.5 text-xs font-semibold text-emerald-950"
                >
                  Đăng ký
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Đăng nhập
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
