"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { captureLeadSource } from "@/lib/leadSource";
import { contactRequestService } from "@/services/contactRequestService";
import { settingService } from "@/services/settingService";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";

const STEPS = [
  {
    num: "01",
    title: "Soi da & đánh giá nền da",
    desc: "Kiểm tra độ ẩm, tình trạng xỉn màu và nhu cầu chăm sóc thực tế.",
  },
  {
    num: "02",
    title: "Làm sạch sâu & cân bằng",
    desc: "Loại bỏ bụi bẩn, bã nhờn nhẹ nhàng mà vẫn giữ lớp màng ẩm tự nhiên.",
  },
  {
    num: "03",
    title: "Dưỡng chất phục hồi chuyên sâu",
    desc: "Bổ sung dưỡng chất giúp da sáng khỏe, mịn màng và căng bóng hơn.",
  },
  {
    num: "04",
    title: "Hướng dẫn chăm sóc tại nhà",
    desc: "Tư vấn chu trình tối giản, dễ duy trì để giữ kết quả lâu dài.",
  },
];

function usePromoCountdown(days = 2) {
  const [time, setTime] = useState({ d: "02", h: "12", m: "40", s: "15" });

  useEffect(() => {
    const target = Date.now() + days * 24 * 3600 * 1000;
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      const sec = Math.floor(diff / 1000);
      const d = String(Math.floor(sec / 86400)).padStart(2, "0");
      const h = String(Math.floor((sec % 86400) / 3600)).padStart(2, "0");
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      setTime({ d, h, m, s });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [days]);

  return time;
}

export default function SkinRecoveryLandingClient({
  slug = "cham-soc-phuc-hoi-da",
}: {
  slug?: string;
}) {
  const countdown = usePromoCountdown(2);
  const [hotlinePhone, setHotlinePhone] = useState("0845628668");
  const [zaloPhone, setZaloPhone] = useState("0845628668");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [skinConcern, setSkinConcern] = useState("Da thiếu ẩm & xỉn màu");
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
        subject: `LP Phục Hồi Da: ${skinConcern}`,
        message:
          message.trim() ||
          `Đăng ký tư vấn da (${skinConcern}) từ trang /lp/${slug}`,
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

      <section className="border-b border-emerald-100 bg-gradient-to-r from-emerald-50/90 via-white to-stone-100">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#15803D] shadow-2xs">
              <span>Tặng soi da &amp; tư vấn phác đồ</span>
              <span className="text-slate-300">•</span>
              <span className="font-mono text-[#0D3B28]">
                {countdown.d}d : {countdown.h}h : {countdown.m}m : {countdown.s}
                s
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight text-[#0D3B28] sm:text-4xl lg:text-5xl">
              Chăm Sóc &amp; Phục Hồi Da Chuyên Sâu Chuẩn Spa
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Quy trình cấp ẩm, làm dịu và phục hồi làn da nhẹ nhàng, cá nhân
              hóa theo từng loại da để da sáng khỏe và rạng rỡ hơn mỗi ngày.
            </p>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="rounded-xl border border-emerald-900/10 bg-white p-4 shadow-2xs"
                >
                  <div className="text-xs font-extrabold text-[#15803D]">
                    BƯỚC {step.num}
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#0D3B28]">
                    {step.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xl lg:col-span-5">
            <h2 className="text-xl font-bold text-[#0D3B28]">
              Nhận tư vấn phác đồ chăm sóc da
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Nhận suất tặng soi da &amp; tư vấn liệu trình phù hợp nền da.
            </p>

            {submittedSuccess && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 sm:text-sm">
                Đăng ký thành công! Chuyên viên da liễu/chăm sóc da sẽ liên hệ
                tư vấn cho bạn sớm.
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
                  Tình trạng da quan tâm
                </label>
                <select
                  value={skinConcern}
                  onChange={(e) => setSkinConcern(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
                >
                  <option value="Da thiếu ẩm & xỉn màu">
                    Da thiếu ẩm &amp; xỉn màu
                  </option>
                  <option value="Da nhạy cảm cần phục hồi">
                    Da nhạy cảm cần phục hồi
                  </option>
                  <option value="Da dầu / lỗ chân lông to">
                    Da dầu / lỗ chân lông to
                  </option>
                  <option value="Chăm sóc định kỳ & dưỡng sáng">
                    Chăm sóc định kỳ &amp; dưỡng sáng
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
                  Ghi chú thêm
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Khung giờ rảnh hoặc câu hỏi về liệu trình..."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#15803D] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded-xl bg-[#15803D] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#166534] disabled:opacity-60"
              >
                {submitting ? "Đang gửi đăng ký..." : "NHẬN TƯ VẤN CHĂM SÓC DA"}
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
