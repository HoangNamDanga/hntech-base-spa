"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { captureLeadSource } from "@/lib/leadSource";
import { contactRequestService } from "@/services/contactRequestService";
import { settingService } from "@/services/settingService";
import HomeFooter from "@/components/layout/HomeFooter";

function formatSlugTitle(slug: string): string {
  if (!slug) return "Dịch vụ & Ưu đãi Spa";
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function SpaGenericLandingClient({
  slug: rawSlug,
}: {
  slug: string;
}) {
  const slug = (rawSlug || "").toLowerCase();
  const readableTitle = `${formatSlugTitle(slug)} — HNTech Spa`;

  const [hotline, setHotline] = useState("0845628668");
  const [zaloPhone, setZaloPhone] = useState("0845628668");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    captureLeadSource();
  }, [slug]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const list = await settingService.getAll();
        if (!active || !Array.isArray(list)) return;
        const map = new Map<string, string>();
        for (const item of list) {
          if (item?.key) {
            map.set(item.key.trim().toLowerCase(), (item.value || "").trim());
          }
        }
        const hl = map.get("hotline_phone") || map.get("hotline");
        const zl = map.get("zalo_phone") || map.get("zalo") || hl;
        if (hl) setHotline(hl);
        if (zl) setZaloPhone(zl);
      } catch {
        // Giữ mặc định
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedSuccess(false);

    if (!fullName.trim() || !phone.trim()) {
      setErrorMsg("Vui lòng nhập đầy đủ Họ và tên và Số điện thoại.");
      return;
    }

    setSubmitting(true);
    try {
      const sourceData = captureLeadSource();
      await contactRequestService.create({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || "",
        subject: `Landing Page Spa: ${readableTitle}`,
        message:
          message.trim() || `Đăng ký đặt lịch từ trang /lp/${slug || "spa"}`,
        trafficSource: sourceData.trafficSource,
        utmCampaign: sourceData.utmCampaign,
      });

      setSubmittedSuccess(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setErrorMsg("Gửi đăng ký thất bại. Vui lòng thử lại hoặc gọi hotline.");
    } finally {
      setSubmitting(false);
    }
  };

  const cleanHotline = hotline.replace(/\D/g, "") || "0845628668";
  const cleanZalo = zaloPhone.replace(/\D/g, "") || "0845628668";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link
            href="/home"
            className="text-sm font-bold text-[#0E98D8] hover:underline"
          >
            ← HNTech Spa
          </Link>
          <div className="flex items-center gap-2.5">
            <a
              href={`tel:${cleanHotline}`}
              className="rounded-lg bg-[#0E98D8] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0c82b9] sm:text-sm"
            >
              Hotline: {hotline}
            </a>
            <a
              href={`https://zalo.me/${cleanZalo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-[#0E98D8] transition hover:bg-sky-100 sm:text-sm"
            >
              Chat Zalo
            </a>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#0E98D8] via-[#0b7eb3] to-slate-900 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-xs">
              Đặt lịch giữ ưu đãi &amp; tư vấn dịch vụ miễn phí
            </span>

            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              {readableTitle}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-sky-100 sm:text-lg">
              Liệu trình chăm sóc &amp; thư giãn bài bản, không gian thoải mái
              và đội ngũ tư vấn đồng hành tận tâm tại HNTech Spa.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl lg:col-span-5">
            <h2 className="text-xl font-bold text-slate-900">
              Đặt lịch &amp; nhận ưu đãi Spa
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Để lại thông tin, chuyên viên HNTech Spa sẽ liên hệ xác nhận lịch
              và tư vấn chi tiết.
            </p>

            {submittedSuccess && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 sm:text-sm">
                Đăng ký thành công! HNTech Spa đã ghi nhận yêu cầu và sẽ liên hệ
                tư vấn sớm nhất.
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700 sm:text-sm">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nhập họ và tên của bạn"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ví dụ: 0912345678"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email (tùy chọn)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dịch vụ quan tâm / Khung giờ mong muốn
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Nhập dịch vụ quan tâm hoặc khung giờ mong muốn..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-[#0E98D8] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0c82b9] disabled:opacity-60"
              >
                {submitting ? "Đang gửi đăng ký..." : "ĐẶT LỊCH TƯ VẤN NGAY"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer chung của hệ thống */}
      <HomeFooter />

      {/* Floating button Zalo + SĐT */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5">
        <a
          href={`https://zalo.me/${cleanZalo}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat Zalo"
          className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0D3B28] shadow-lg transition hover:bg-emerald-50"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#0E98D8]" />
          <span>Zalo</span>
        </a>
        <a
          href={`tel:${cleanHotline}`}
          aria-label={`Gọi điện ${hotline}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#0E98D8] px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-[#0c82b9]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          <span>{hotline}</span>
        </a>
      </div>
    </div>
  );
}
