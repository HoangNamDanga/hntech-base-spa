"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSettingsQuery } from "@/hooks/useSettings";

interface BranchGroup {
  region: string;
  countLabel: string;
  branches: {
    name: string;
    address: string;
    phone?: string;
  }[];
}

const BRANCH_GROUPS: BranchGroup[] = [
  {
    region: "Hà Nội",
    countLabel: "Hà Nội (1)",
    branches: [
      {
        name: "Spa Cơ sở Đại Thanh",
        address: "Xã Đại Thanh, Thành phố Hà Nội",
      },
    ],
  },
];

export default function HomeFooter() {
  const { data: settings = [] } = useSettingsQuery();
  const [openRegion, setOpenRegion] = useState<string | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const settingMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of settings) {
      if (item.key) {
        map.set(item.key.trim().toLowerCase(), item.value ?? "");
      }
    }
    return map;
  }, [settings]);

  const siteName =
    settingMap.get("site_name")?.trim() || "HNTech Spa & Wellness";
  const hotline = settingMap.get("hotline_phone")?.trim() || "0845628668";
  const zalo = settingMap.get("zalo_phone")?.trim() || hotline;
  const email =
    settingMap.get("contact_email")?.trim() || "contact@hntechedu.vn";
  const address =
    settingMap.get("address")?.trim() || "Xã Đại Thanh, Thành phố Hà Nội";
  const footerText =
    settingMap.get("footer_text")?.trim() ||
    `© ${currentYear} - Bản quyền thuộc về ${siteName}`;

  const cleanHotline = hotline.replace(/\D/g, "");
  const cleanZalo = zalo.replace(/\D/g, "");

  return (
    <footer className="border-t border-emerald-950/15 bg-[#0D3B28] text-white">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6">
        {/* Khối 1: 3 cột thông tin chính */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Cột 1: Thông tin đơn vị */}
          <div className="space-y-2.5 md:col-span-5">
            <h3 className="text-lg font-bold tracking-tight text-white">
              {siteName}
            </h3>
            <p className="text-sm leading-relaxed text-emerald-100/90">
              Địa chỉ: {address}
            </p>
            <p className="text-sm leading-relaxed text-emerald-100/90">
              Email:{" "}
              <a
                href={`mailto:${email}`}
                className="underline-offset-2 hover:text-white hover:underline"
              >
                {email}
              </a>
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="#contact"
                aria-label="Facebook"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm bg-white text-xs font-black text-[#0D3B28] transition hover:bg-emerald-100"
              >
                f
              </a>
              <a
                href="#news"
                aria-label="Tin tức và ưu đãi"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm bg-white text-[10px] font-black text-[#0D3B28] transition hover:bg-emerald-100"
              >
                ▶
              </a>
            </div>
          </div>

          {/* Cột 2: Tư vấn khách hàng */}
          <div className="space-y-2.5 md:col-span-3">
            <h3 className="text-lg font-bold tracking-tight text-white">
              Đặt lịch &amp; tư vấn
            </h3>
            <ul className="space-y-1.5 text-sm text-emerald-100/90">
              <li>
                <Link
                  href="#contact"
                  className="transition hover:text-white hover:underline"
                >
                  Đặt lịch tư vấn liệu trình
                </Link>
              </li>
              <li>
                <a
                  href={`tel:${cleanHotline}`}
                  className="transition hover:text-white hover:underline"
                >
                  Hotline: {hotline}
                </a>
              </li>
              <li>
                <a
                  href={`https://zalo.me/${cleanZalo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-white hover:underline"
                >
                  Zalo: {zalo}
                </a>
              </li>
            </ul>
          </div>

          {/* Cột 3: Giới thiệu */}
          <div className="space-y-2.5 md:col-span-4">
            <h3 className="text-lg font-bold tracking-tight text-white">
              Giới thiệu
            </h3>
            <ul className="space-y-1.5 text-sm text-emerald-100/90">
              <li>
                <Link
                  href="#about"
                  className="transition hover:text-white hover:underline"
                >
                  Về {siteName}
                </Link>
              </li>
              <li>
                <Link
                  href="#services"
                  className="transition hover:text-white hover:underline"
                >
                  Dịch vụ &amp; liệu trình Spa
                </Link>
              </li>
              <li>
                <Link
                  href="#news"
                  className="transition hover:text-white hover:underline"
                >
                  Tin tức &amp; ưu đãi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Khối 2: Hệ thống chi nhánh Spa */}
        <div className="mt-10">
          <h4 className="text-center text-base font-bold tracking-tight text-white sm:text-lg">
            Hệ thống chi nhánh {siteName}
          </h4>
          <div className="mt-3 border-t border-emerald-200/20 pt-4">
            <div className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              {BRANCH_GROUPS.map((group) => {
                const isOpen = openRegion === group.region;
                return (
                  <div
                    key={group.region}
                    className="border-b border-emerald-200/20 pb-2"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenRegion(isOpen ? null : group.region)
                      }
                      className="flex w-full cursor-pointer items-center justify-between py-1 text-left text-xs font-medium text-emerald-100/95 transition hover:text-white"
                    >
                      <span>{group.countLabel}</span>
                      <span
                        className={`text-[10px] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      >
                        ⌄
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mt-1.5 space-y-1.5 pl-1 text-xs text-emerald-100/85">
                        {group.branches.map((branch) => (
                          <div
                            key={branch.name}
                            className="rounded bg-[#09291C] px-2.5 py-1.5"
                          >
                            <div className="font-semibold text-white">
                              {branch.name}
                            </div>
                            <div>{branch.address}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Khối 3: Bản quyền & thông tin bổ sung */}
        <div className="mt-4 flex flex-col items-start justify-between gap-4 text-xs text-emerald-100/90 sm:flex-row sm:items-center">
          <p>{footerText}</p>

          {/* Cột giữa: Chứng nhận / Bộ Công Thương */}
          <div className="flex items-center gap-2">
            <a
              href="#about"
              aria-label="Đã thông báo Bộ Công Thương"
              className="inline-flex items-center gap-2 rounded-md border border-emerald-300/35 bg-emerald-700 px-3 py-1.5 text-white shadow-xs transition hover:bg-emerald-600"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-black text-emerald-800">
                ✓
              </span>
              <div className="text-left leading-tight">
                <div className="text-[9px] font-semibold uppercase tracking-wider text-emerald-100">
                  Đã thông báo
                </div>
                <div className="text-[11px] font-extrabold tracking-wide text-white">
                  BỘ CÔNG THƯƠNG
                </div>
              </div>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${cleanHotline}`}
              className="rounded border border-emerald-200/25 bg-[#1E563E] px-3 py-1.5 font-medium text-white transition hover:bg-[#246549]"
            >
              Gọi {hotline}
            </a>
            <a
              href={`https://zalo.me/${cleanZalo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-emerald-200/25 bg-[#1E563E] px-3 py-1.5 font-medium text-white transition hover:bg-[#246549]"
            >
              Chat Zalo
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
