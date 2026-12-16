"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { captureLeadSource } from "@/lib/leadSource";
import { contactRequestService } from "@/services/contactRequestService";
import { settingService } from "@/services/settingService";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";

const PERKS = [
  "Giảm đến 30% liệu trình chăm sóc da & thư giãn khi đặt lịch sớm",
  "Ưu đãi gói thư giãn đôi dành cho cặp đôi, bạn bè hoặc gia đình",
  "Báo giá rõ ràng, tư vấn tận tâm trước khi thực hiện dịch vụ",
  "Hỗ trợ đổi/dời lịch linh hoạt khi liên hệ trước giờ hẹn",
];

function useWeeklyOfferCountdown() {
  const [units, setUnits] = useState([
    { label: "Ngày", value: "03" },
    { label: "Giờ", value: "08" },
    { label: "Phút", value: "24" },
    { label: "Giây", value: "10" },
  ]);

  useEffect(() => {
    const deadline = Date.now() + (3 * 24 + 8) * 3600 * 1000 + 24 * 60 * 1000;
    const calc = () => {
      const diff = Math.max(0, deadline - Date.now());
      const sec = Math.floor(diff / 1000);
      const d = String(Math.floor(sec / 86400)).padStart(2, "0");
      const h = String(Math.floor((sec % 86400) / 3600)).padStart(2, "0");
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      setUnits([
        { label: "Ngày", value: d },
        { label: "Giờ", value: h },
        { label: "Phút", value: m },
        { label: "Giây", value: s },
      ]);
    };
    calc();
    const id = window.setInterval(calc, 1000);
    return () => window.clearInterval(id);
  }, []);

  return units;
}

export default function BookingPromoLandingClient({
  slug = "uu-dai-dat-lich",
}: {
  slug?: string;
}) {
  const countdownUnits = useWeeklyOfferCountdown();
  const [hotlinePhone, setHotlinePhone] = useState("0845628668");
  const [zaloPhone, setZaloPhone] = useState("0845628668");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [guestType, setGuestType] = useState("Đi 1 người (Ưu đãi cá nhân)");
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
        subject: `LP Ưu Đãi Đặt Lịch: ${guestType}`,
        message:
          message.trim() || `Giữ ưu đãi (${guestType}) từ trang /lp/${slug}`,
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
              className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 sm:text-sm"
            >
              Chat Zalo
            </a>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#082418] via-[#0D3B28] to-[#15803D] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/40">
              Ưu đãi đặt lịch tuần này • Giảm đến 30% &amp; gói đôi
            </span>

            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Đặt Lịch Sớm — Nhận Ưu Đãi Chăm Sóc &amp; Thư Giãn Toàn Diện
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              Giữ trọn mức ưu đãi tuần này cho liệu trình chăm sóc da, thư giãn
              và gói đôi tại HNTech Spa trước khi hết suất ưu tiên.
            </p>

            {/* Đồng hồ đếm ngược 4 ô */}
            <div className="pt-1">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-200">
                Thời gian ưu đãi còn lại
              </p>
              <div className="grid max-w-md grid-cols-4 gap-2.5">
                {countdownUnits.map((u) => (
                  <div
                    key={u.label}
                    className="rounded-xl border border-white/15 bg-[#082418]/65 px-3 py-2.5 text-center backdrop-blur-xs"
                  >
                    <div className="font-mono text-xl font-extrabold text-white sm:text-2xl">
                      {u.value}
                    </div>
                    <div className="mt-0.5 text-[11px] text-emerald-100/80">
                      {u.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <ul className="space-y-2 pt-2 text-sm text-emerald-50/95">
              {PERKS.map((perk, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-300" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl lg:col-span-5">
            <h2 className="text-xl font-bold text-[#0D3B28]">
              Đăng ký giữ ưu đãi tuần này
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Điền thông tin để đặt lịch sớm và nhận ưu đãi áp dụng cho tuần.
            </p>

            {submittedSuccess && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 sm:text-sm">
                Giữ ưu đãi thành công! HNTech Spa sẽ liên hệ xác nhận lịch hẹn
                và ưu đãi cho bạn.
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
                  Hình thức đặt lịch
                </label>
                <select
                  value={guestType}
                  onChange={(e) => setGuestType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
                >
                  <option value="Đi 1 người (Ưu đãi cá nhân)">
                    Đi 1 người (Ưu đãi cá nhân)
                  </option>
                  <option value="Gói thư giãn đôi (2 khách)">
                    Gói thư giãn đôi (2 khách)
                  </option>
                  <option value="Tư vấn chọn dịch vụ trước">
                    Tư vấn chọn dịch vụ trước
                  </option>
                </select>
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
                  Ngày / giờ mong muốn &amp; ghi chú
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ví dụ: Thứ 7 khoảng 15h, cần tư vấn thêm..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-[#15803D] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#166534] disabled:opacity-60"
              >
                {submitting ? "Đang gửi đăng ký..." : "GIỮ ƯU ĐÃI ĐẶT LỊCH"}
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
