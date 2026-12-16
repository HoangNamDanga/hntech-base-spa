"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { captureLeadSource } from "@/lib/leadSource";
import { contactRequestService } from "@/services/contactRequestService";
import { settingService } from "@/services/settingService";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";

const HIGHLIGHTS = [
  "Trị liệu chuyên sâu vùng cổ vai gáy, lưng và massage tinh dầu thiên nhiên",
  "Không gian yên tĩnh, ánh sáng dịu nhẹ giúp giải tỏa căng thẳng nhanh chóng",
  "Tư vấn tình trạng cơ thể và chọn liệu trình phù hợp 1-1 trước khi làm",
  "Xác nhận khung giờ linh hoạt, hỗ trợ nhanh qua Hotline & Zalo",
];

const PACKAGES = [
  {
    name: "Thư Giãn Cổ Vai Gáy 60'",
    note: "Giảm áp lực văn phòng, hỗ trợ ngủ ngon",
    badge: "Phổ biến",
  },
  {
    name: "Massage Tinh Dầu Toàn Thân 75'",
    note: "Cân bằng năng lượng, thả lỏng cơ bắp",
    badge: "Thư giãn sâu",
  },
  {
    name: "Trị Liệu Đá Nóng & Phục Hồi",
    note: "Làm ấm cơ thể, giảm nhức mỏi tích tụ",
    badge: "Ưu đãi suất sớm",
  },
];

function useCountdownToEndOfDay() {
  const [left, setLeft] = useState({ h: "04", m: "28", s: "45" });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const totalSec = Math.floor(diff / 1000);
      const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
      const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
      const s = String(totalSec % 60).padStart(2, "0");
      setLeft({ h, m, s });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return left;
}

export default function MassageLandingClient({
  slug = "tri-lieu-massage",
}: {
  slug?: string;
}) {
  const countdown = useCountdownToEndOfDay();
  const [hotlinePhone, setHotlinePhone] = useState("0845628668");
  const [zaloPhone, setZaloPhone] = useState("0845628668");

  const [selectedPkg, setSelectedPkg] = useState(PACKAGES[0].name);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    captureLeadSource();
  }, []);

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
        if (hl) setHotlinePhone(hl);
        if (zl) setZaloPhone(zl);
      } catch {
        // Giữ mặc định
      }
    })();
    return () => {
      active = false;
    };
  }, []);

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
        subject: `LP Massage & Trị Liệu: ${selectedPkg}`,
        message:
          message.trim() || `Đăng ký gói "${selectedPkg}" từ trang /lp/${slug}`,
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

  const cleanHotline = hotlinePhone.replace(/\D/g, "") || "0845628668";
  const cleanZalo = zaloPhone.replace(/\D/g, "") || "0845628668";

  return (
    <div className="min-h-screen bg-stone-50 text-slate-900">
      <header className="border-b border-emerald-900/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link
            href="/home"
            className="text-sm font-bold text-[#0D3B28] hover:text-emerald-700 hover:underline"
          >
            ← HNTech Spa
          </Link>
          <div className="flex items-center gap-2.5">
            <a
              href={`tel:${cleanHotline}`}
              className="rounded-lg bg-[#15803D] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#166534] sm:text-sm"
            >
              Hotline: {hotlinePhone}
            </a>
            <a
              href={`https://zalo.me/${cleanZalo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-emerald-700/25 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#0D3B28] transition hover:bg-emerald-100 sm:text-sm"
            >
              Chat Zalo
            </a>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#15803D] via-[#0F5132] to-[#0D3B28] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-amber-300" />
              <span>Ưu đãi liệu trình thư giãn kết thúc sau:</span>
              <span className="rounded bg-[#082418]/70 px-2 py-0.5 font-mono text-amber-200">
                {countdown.h}:{countdown.m}:{countdown.s}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Trị Liệu &amp; Massage Thư Giãn Phục Hồi Năng Lượng
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              Giảm nhức mỏi cổ vai gáy, xua tan căng thẳng sau ngày dài làm việc
              với liệu trình massage &amp; trị liệu chuyên sâu tại HNTech Spa.
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PACKAGES.map((pkg) => {
                const active = selectedPkg === pkg.name;
                return (
                  <button
                    key={pkg.name}
                    type="button"
                    onClick={() => setSelectedPkg(pkg.name)}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-amber-300 bg-white text-[#0D3B28] shadow-md"
                        : "border-white/20 bg-white/10 text-white hover:bg-white/15"
                    }`}
                  >
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? "bg-emerald-100 text-[#15803D]"
                          : "bg-white/15 text-amber-200"
                      }`}
                    >
                      {pkg.badge}
                    </span>
                    <div className="mt-1.5 text-xs font-bold leading-snug">
                      {pkg.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <ul className="space-y-2 pt-1 text-sm text-emerald-50/95">
              {HIGHLIGHTS.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#0D3B28]">
                Giữ suất trị liệu ưu đãi
              </h2>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-[#15803D]">
                Còn {countdown.h}h:{countdown.m}m
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Gói đang chọn:{" "}
              <strong className="text-[#15803D]">{selectedPkg}</strong>
            </p>

            {submittedSuccess && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 sm:text-sm">
                Đã nhận lịch đăng ký! HNTech Spa sẽ liên hệ xác nhận suất ưu đãi
                sớm nhất.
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
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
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
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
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
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Khung giờ / Vùng cần trị liệu
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ví dụ: Đau mỏi vai gáy, muốn đặt lịch tối nay hoặc ngày mai..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-[#15803D] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#166534] disabled:opacity-60"
              >
                {submitting ? "Đang gửi đăng ký..." : "ĐẶT LỊCH TRỊ LIỆU NGAY"}
              </button>
            </form>
          </div>
        </div>
      </section>

      <HomeFooter />

      <FloatingContactAndLeadPopup
        hotlinePhone={hotlinePhone}
        zaloPhone={zaloPhone}
      />
    </div>
  );
}
