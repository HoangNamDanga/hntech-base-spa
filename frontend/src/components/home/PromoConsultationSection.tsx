"use client";

import React, { useState } from "react";
import { contactRequestService } from "@/services/contactRequestService";

const PROMO_ITEMS = [
  {
    title: "01. CHẤT LƯỢNG HÀNG ĐẦU – GIÁ ƯU ĐÃI",
    desc: "Cam kết mang đến các sản phẩm chính hãng, hiệu suất vượt trội với mức giá khuyến mãi hấp dẫn, tiết kiệm chi phí.",
  },
  {
    title: "02. AN TÂM SỬ DỤNG – BẢO HÀNH DÀI HẠN",
    desc: "Chương trình khuyến mãi đi kèm chế độ bảo hành uy tín, đảm bảo sự an tâm trong suốt quá trình sử dụng.",
  },
  {
    title: "03. KHUYẾN MÃI ĐA DẠNG – CƠ HỘI ĐẶC BIỆT",
    desc: "Cơ hội nhận thêm quà tặng giá trị, ưu đãi khi mua số lượng lớn hoặc combo sản phẩm, cùng nhiều chương trình độc quyền.",
  },
];

export function PromoConsultationSection() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [quickPhone, setQuickPhone] = useState("");

  const [submittingMain, setSubmittingMain] = useState(false);
  const [submittingQuick, setSubmittingQuick] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleMainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || submittingMain) return;

    try {
      setSubmittingMain(true);
      setSubmittedMsg(null);
      setErrorMsg(null);

      const cleanName = fullName.trim();
      const cleanPhone = phone.trim();
      const cleanAddress = address.trim();
      const cleanNote = note.trim();

      const combinedMessage = [
        `SĐT: ${cleanPhone}`,
        cleanAddress ? `Địa chỉ: ${cleanAddress}` : null,
        cleanNote ? `Ghi chú: ${cleanNote}` : "Yêu cầu tư vấn & nhận ưu đãi.",
      ]
        .filter(Boolean)
        .join(" | ");

      await contactRequestService.create({
        fullName: cleanName,
        phone: cleanPhone,
        subject: "Đăng ký nhận tư vấn & khuyến mãi",
        message: combinedMessage,
        trafficSource: "Website",
      });

      setSubmittedMsg(
        "Đã gửi yêu cầu tư vấn! Chúng tôi sẽ liên hệ lại sớm nhất.",
      );
      setFullName("");
      setPhone("");
      setAddress("");
      setNote("");
    } catch {
      setErrorMsg("Gửi yêu cầu thất bại. Vui lòng thử lại sau.");
    } finally {
      setSubmittingMain(false);
    }
  };

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPhone.trim() || submittingQuick) return;

    try {
      setSubmittingQuick(true);
      setSubmittedMsg(null);
      setErrorMsg(null);

      const cleanQuickPhone = quickPhone.trim();

      await contactRequestService.create({
        fullName: `Khách yêu cầu gọi lại (${cleanQuickPhone})`,
        phone: cleanQuickPhone,
        subject: "Đăng ký tư vấn nhanh qua SĐT",
        message: `Khách để lại SĐT ${cleanQuickPhone} để nhận tư vấn và ưu đãi.`,
        trafficSource: "Website",
      });

      setSubmittedMsg(
        `Đã ghi nhận SĐT ${cleanQuickPhone}. Nhân viên CSKH sẽ gọi lại ngay!`,
      );
      setQuickPhone("");
    } catch {
      setErrorMsg("Không gửi được yêu cầu gọi lại. Vui lòng thử lại sau.");
    } finally {
      setSubmittingQuick(false);
    }
  };

  return (
    <div id="dang-ky-tu-van">
      <section className="bg-[#f8fafb] py-12">
        <div className="mx-auto grid max-w-[1140px] grid-cols-1 gap-8 px-4 lg:grid-cols-12">
          {/* Cột trái: Chương trình khuyến mãi */}
          <div className="lg:col-span-6">
            <h2 className="text-center text-2xl font-extrabold uppercase text-[#00a651] sm:text-3xl">
              Chương trình khuyến mãi
            </h2>
            <p className="mt-2 text-center text-xs font-bold text-slate-700 sm:text-sm">
              Tự hào là thương hiệu uy tín trong lĩnh vực cung cấp sản phẩm chất
              lượng!
            </p>

            <div className="mt-6 space-y-4">
              {PROMO_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="relative flex items-center gap-4 rounded-xl border-l-8 border-[#007a3d] bg-white p-5 shadow-sm"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#00a651]">
                    <svg
                      className="h-9 w-9"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M20 7h-2.18A3 3 0 0 0 15 3c-1.3 0-2.4.84-2.82 2h-.36A3 3 0 0 0 9 3a3 3 0 0 0-2.82 4H4c-1.1 0-2 .9-2 2v3h9V7h2v5h9V9c0-1.1-.9-2-2-2ZM9 5a1 1 0 1 1 0 2 1 1 0 0 1 0-2Zm6 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM3 14v5c0 1.1.9 2 2 2h6v-7H3Zm10 7h6c1.1 0 2-.9 2-2v-5h-8v7Z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold uppercase text-[#00a651] sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cột phải: Form đăng ký nhận tư vấn */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-gradient-to-b from-[#008c44] to-[#00a651] p-6 text-white shadow-md sm:p-8">
              <h2 className="text-center text-2xl font-extrabold uppercase sm:text-3xl">
                Đăng ký nhận tư vấn
              </h2>
              <p className="mt-2 text-center text-xs text-emerald-50 sm:text-sm">
                Nhập thông tin đầy đủ để nhận ưu đãi và khuyến mãi đặc biệt!
              </p>

              <form onSubmit={handleMainSubmit} className="mt-6 space-y-3.5">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tên cá nhân/ Tổ chức . . ."
                  className="h-10 w-full rounded bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Số điện thoại . . ."
                  className="h-10 w-full rounded bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Địa chỉ liên hệ . . ."
                  className="h-10 w-full rounded bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
                <textarea
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ghi chú yêu cầu khác . . ."
                  className="w-full rounded bg-white p-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />

                {submittedMsg && (
                  <p className="rounded bg-white/15 px-3 py-2 text-center text-xs font-medium text-white">
                    {submittedMsg}
                  </p>
                )}
                {errorMsg && (
                  <p className="rounded bg-red-600/90 px-3 py-2 text-center text-xs font-medium text-white">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-1 text-center">
                  <button
                    type="submit"
                    disabled={submittingMain}
                    className="rounded-md bg-white px-6 py-2.5 text-xs font-extrabold uppercase text-[#00a651] shadow transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submittingMain ? "Đang gửi..." : "Gửi yêu cầu"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Thanh CTA ngang xanh lá bên dưới */}
      <section className="bg-[#00a651] py-5 text-white">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-between gap-4 px-4 md:flex-row">
          <div>
            <h3 className="text-lg font-extrabold uppercase sm:text-xl">
              Đăng ký tư vấn &amp; nhận ưu đãi mới nhất
            </h3>
            <p className="mt-1 text-xs text-emerald-50 sm:text-sm">
              Cơ hội giảm trừ thêm đến{" "}
              <span className="font-extrabold text-white">1.000.000đ</span> khi
              gửi yêu cầu tư vấn tại đây!
            </p>
          </div>

          <form
            onSubmit={handleQuickSubmit}
            className="flex w-full max-w-md overflow-hidden rounded"
          >
            <input
              type="tel"
              required
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value)}
              placeholder="Số điện thoại"
              className="h-10 flex-1 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={submittingQuick}
              className="bg-[#e60012] px-5 text-xs font-extrabold uppercase text-white transition hover:bg-[#c50010] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submittingQuick ? "Đang gửi..." : "Gửi yêu cầu"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
