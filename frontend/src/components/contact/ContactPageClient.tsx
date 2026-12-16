"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";
import { useSettingsQuery } from "@/hooks/useSettings";
import { useCart } from "@/context/CartContext";
import {
  contactRequestService,
  type CreateContactRequestDto,
} from "@/services/contactRequestService";

const ENV_FEATURE_CART = process.env.NEXT_PUBLIC_FEATURE_CART !== "false";
const CART_TOGGLE_KEYS = [
  "show_cart",
  "enable_cart",
  "cart_enabled",
  "is_cart_enabled",
];

const DEFAULT_BRAND_NAME = "HNTech Spa";
const DEFAULT_DESCRIPTION =
  "HNTech Spa là không gian chăm sóc sắc đẹp, trị liệu da và thư giãn chuẩn y khoa, tập trung phục hồi chuyên sâu và mang lại sự an tâm cho khách hàng.";
const DEFAULT_ADDRESS = "Đại Thanh, Thành phố Hà Nội";
const DEFAULT_WORKING_HOURS = "Giờ mở cửa: 08:30 – 22:00 hằng ngày";
const DEFAULT_HOTLINE = "0845628668";
const DEFAULT_EMAIL = "contact@hntechspa.vn";
const BREADCRUMB_IMAGE_SRC = "/breadcrumb.webp";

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

function formatPhoneDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 4)}.${digits.slice(4, 7)}.${digits.slice(7)}`;
  }
  return raw || DEFAULT_HOTLINE;
}

function getUtmCampaign(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = params.get("utm_campaign")?.trim();
    return utm || undefined;
  } catch {
    return undefined;
  }
}

function findSettingValue(
  settings: Array<{ key?: string | null; value?: string | null }>,
  candidates: string[],
  fallback: string,
): string {
  const lowerMap = new Map<string, string>();
  for (const s of settings) {
    if (s.key) {
      lowerMap.set(s.key.trim().toLowerCase(), (s.value ?? "").trim());
    }
  }

  for (const key of candidates) {
    const val = lowerMap.get(key.toLowerCase());
    if (val) return val;
  }

  for (const s of settings) {
    const k = (s.key || "").toLowerCase();
    if (
      candidates.some((c) => k.includes(c.toLowerCase())) &&
      (s.value || "").trim()
    ) {
      return (s.value || "").trim();
    }
  }

  return fallback;
}

export default function ContactPageClient() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const subjectParam = searchParams.get("subject")?.trim() || "";

  const { totalItems } = useCart();
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [breadcrumbMissing, setBreadcrumbMissing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (subjectParam && !message) {
      setMessage(`Tôi cần tư vấn / đặt lịch: ${subjectParam}`);
    }
  }, [subjectParam, message]);

  const contactInfo = useMemo(() => {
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

    const brandName = findSettingValue(
      settings,
      ["site_name", "brand_name", "spa_name", "company_name"],
      DEFAULT_BRAND_NAME,
    );
    const description = findSettingValue(
      settings,
      ["contact_description", "about_short", "site_description", "description"],
      DEFAULT_DESCRIPTION,
    );
    const address = findSettingValue(
      settings,
      ["contact_address", "site_address", "address", "spa_address", "dia_chi"],
      DEFAULT_ADDRESS,
    );
    const workingHours = findSettingValue(
      settings,
      ["working_hours", "opening_hours", "hours", "gio_mo_cua"],
      DEFAULT_WORKING_HOURS,
    );
    const hotline = findSettingValue(
      settings,
      ["hotline_phone", "hotline", "phone", "sdt"],
      DEFAULT_HOTLINE,
    );
    const contactEmail = findSettingValue(
      settings,
      ["contact_email", "site_email", "email", "support_email"],
      DEFAULT_EMAIL,
    );
    const customMapEmbed = findSettingValue(
      settings,
      ["google_map_embed", "map_embed_url", "map_url"],
      "",
    );

    const cleanHotline = hotline.replace(/\D/g, "") || DEFAULT_HOTLINE;
    const mapQuery = `${brandName} ${address}`.trim();
    const embedSrc = customMapEmbed.startsWith(
      "https://www.google.com/maps/embed",
    )
      ? customMapEmbed
      : `https://www.google.com/maps?q=${encodeURIComponent(mapQuery || address)}&output=embed`;
    const externalMapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery || address)}`;

    return {
      showCart: ENV_FEATURE_CART && resolvedShowCart,
      brandName,
      description,
      address,
      workingHours,
      hotline,
      cleanHotline,
      hotlineDisplay: formatPhoneDisplay(hotline),
      contactEmail,
      embedSrc,
      externalMapHref,
    };
  }, [settings]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setFeedback({
        type: "error",
        text: "Vui lòng nhập họ và tên.",
      });
      return;
    }

    const digits = trimmedPhone.replace(/\D/g, "");
    if (digits.length < 9 || digits.length > 12) {
      setFeedback({
        type: "error",
        text: "Vui lòng nhập số điện thoại hợp lệ.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload: CreateContactRequestDto = {
        fullName: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail || undefined,
        subject: subjectParam || "Liên hệ từ trang /lien-he",
        message:
          trimmedMessage ||
          subjectParam ||
          "Khách hàng yêu cầu liên hệ tư vấn.",
        trafficSource: "website",
        utmCampaign: getUtmCampaign(),
      };

      await contactRequestService.create(payload);

      await queryClient.invalidateQueries({
        predicate: (query) =>
          Array.isArray(query.queryKey) &&
          String(query.queryKey[0] ?? "")
            .toLowerCase()
            .includes("contact"),
      });

      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "hntech_contact_updated_at",
          String(Date.now()),
        );
        window.dispatchEvent(new Event("hntech:contact-created"));
      }

      setFeedback({
        type: "success",
        text: `Gửi thông tin thành công! Đội ngũ ${contactInfo.brandName} sẽ liên hệ lại qua số ${trimmedPhone} sớm nhất.`,
      });
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      const apiMsg = (
        err as { response?: { data?: { message?: string; title?: string } } }
      )?.response?.data;
      setFeedback({
        type: "error",
        text:
          apiMsg?.message ||
          apiMsg?.title ||
          "Không thể gửi yêu cầu lúc này. Vui lòng thử lại hoặc gọi hotline.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar
        showCart={contactInfo.showCart}
        cartCount={totalItems}
        cartHref="/gio-hang"
      />

      {/* Banner breadcrumb.webp full-width */}
      <section className="relative h-48 w-full overflow-hidden bg-emerald-950 sm:h-60">
        {!breadcrumbMissing && (
          <img
            src={BREADCRUMB_IMAGE_SRC}
            alt="Liên hệ"
            onError={() => setBreadcrumbMissing(true)}
            className="h-full w-full object-cover object-center"
          />
        )}
        <div
          className={`pointer-events-none absolute inset-0 z-10 ${
            breadcrumbMissing
              ? "bg-gradient-to-r from-[#0F3D2E] via-emerald-900 to-[#14533E]"
              : "bg-gradient-to-b from-white/20 via-white/35 to-white/25"
          }`}
        />
        <div className="relative z-20 mx-auto flex h-full max-w-6xl flex-col items-center justify-center px-4 text-center">
          <h1
            className={`text-3xl font-bold tracking-tight sm:text-4xl ${
              breadcrumbMissing
                ? "text-white"
                : "text-[#0F3D2E] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
            }`}
          >
            Liên hệ
          </h1>
          <nav
            aria-label="Breadcrumb"
            className={`mt-2 flex items-center gap-2 text-xs font-semibold sm:text-sm ${
              breadcrumbMissing
                ? "text-emerald-100/90"
                : "text-emerald-950 drop-shadow-[0_1px_6px_rgba(255,255,255,0.95)]"
            }`}
          >
            <Link
              href="/home"
              className={`transition ${
                breadcrumbMissing ? "hover:text-white" : "hover:text-[#0F3D2E]"
              }`}
            >
              Trang chủ
            </Link>
            <span>&rsaquo;</span>
            <span
              className={
                breadcrumbMissing ? "text-amber-300" : "text-[#0F766E]"
              }
            >
              Liên hệ
            </span>
          </nav>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="space-y-6 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8">
          {/* Phần trên 2 cột: Thông tin liên hệ + Form */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Cột trái: Thông tin từ Settings */}
            <div className="lg:col-span-6">
              <h2 className="text-2xl font-bold text-[#0F3D2E] sm:text-3xl">
                {contactInfo.brandName}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {contactInfo.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Địa chỉ */}
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0F3D2E]/25 bg-emerald-50/60 text-[#0F3D2E]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" />
                      <circle cx="12" cy="9" r="2.5" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3D2E]">
                      Địa chỉ
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {contactInfo.address}
                    </p>
                  </div>
                </div>

                {/* Thời gian làm việc */}
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0F3D2E]/25 bg-emerald-50/60 text-[#0F3D2E]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3D2E]">
                      Thời gian làm việc
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {contactInfo.workingHours}
                    </p>
                  </div>
                </div>

                {/* Hotline */}
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0F3D2E]/25 bg-emerald-50/60 text-[#0F3D2E]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3D2E]">
                      Hotline
                    </h3>
                    <a
                      href={`tel:${contactInfo.cleanHotline}`}
                      className="mt-1 block text-xs font-medium text-slate-700 hover:text-[#0F3D2E]"
                    >
                      {contactInfo.hotlineDisplay}
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0F3D2E]/25 bg-emerald-50/60 text-[#0F3D2E]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-4 w-4"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3D2E]">Email</h3>
                    <a
                      href={`mailto:${contactInfo.contactEmail}`}
                      className="mt-1 block break-all text-xs font-medium text-slate-700 hover:text-[#0F3D2E]"
                    >
                      {contactInfo.contactEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Cột phải: Form liên hệ */}
            <div className="lg:col-span-6">
              <h2 className="text-xl font-bold text-[#0F3D2E]">
                Liên hệ với chúng tôi
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Nếu bạn có thắc mắc gì, có thể gửi yêu cầu cho chúng tôi, và
                chúng tôi sẽ liên lạc lại với bạn sớm nhất có thể.
              </p>

              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Họ và tên"
                  required
                  className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none"
                />

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Điện thoại*"
                  required
                  className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none"
                />

                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Nội dung"
                  className="w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3D2E] focus:outline-none"
                />

                {feedback && (
                  <p
                    className={`rounded-md px-3 py-2 text-xs font-medium ${
                      feedback.type === "success"
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-md bg-[#0F3D2E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#09291F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Đang gửi..." : "Gửi thông tin"}
                </button>
              </form>
            </div>
          </div>

          {/* Phần dưới: Bản đồ Google Maps theo địa chỉ trong settings */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <iframe
              key={contactInfo.embedSrc}
              title={`Bản đồ ${contactInfo.brandName}`}
              src={contactInfo.embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[340px] w-full border-0 sm:h-[420px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
              <span className="truncate">
                Địa chỉ bản đồ: <strong>{contactInfo.address}</strong>
              </span>
              <a
                href={contactInfo.externalMapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0F3D2E] hover:underline"
              >
                Mở trong Google Maps &rarr;
              </a>
            </div>
          </div>
        </div>
      </main>

      <FloatingContactAndLeadPopup
        hotlinePhone={contactInfo.cleanHotline}
        zaloPhone={contactInfo.cleanHotline}
      />

      <HomeFooter />
    </div>
  );
}
