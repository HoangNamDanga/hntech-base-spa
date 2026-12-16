"use client";

import { useEffect, useState } from "react";
import { useCreateContactRequestMutation } from "@/hooks/useContactRequests";

const POPUP_DELAY_MS = 5_000;

interface FloatingContactAndLeadPopupProps {
  hotlinePhone: string;
  zaloPhone: string;
}

export default function FloatingContactAndLeadPopup({
  hotlinePhone,
  zaloPhone,
}: FloatingContactAndLeadPopupProps) {
  const createContactMutation = useCreateContactRequestMutation();

  const [showLeadPopup, setShowLeadPopup] = useState(false);
  const [showPhoneInput, setShowPhoneInput] = useState(false);
  const [popupPhone, setPopupPhone] = useState("");
  const [popupStatus, setPopupStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const alreadyDismissed = sessionStorage.getItem("hntech_popup_shown");
    if (alreadyDismissed === "1") return;

    const timer = window.setTimeout(() => {
      sessionStorage.setItem("hntech_popup_shown", "1");
      setShowLeadPopup(true);
    }, POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  const closeLeadPopup = () => {
    setShowLeadPopup(false);
    setShowPhoneInput(false);
    setPopupStatus(null);
  };

  const handlePopupPhoneSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();
    setPopupStatus(null);

    const trimmedPhone = popupPhone.trim();
    if (!trimmedPhone) {
      setPopupStatus({
        type: "error",
        text: "Vui lòng nhập số điện thoại.",
      });
      return;
    }

    try {
      await createContactMutation.mutateAsync({
        fullName: "Khách đăng ký nhanh (Popup)",
        phone: trimmedPhone,
        email: "",
        subject: "Tư vấn qua điện thoại",
        message: "Đăng ký nhận tư vấn qua điện thoại từ popup trang chủ.",
      });

      setPopupStatus({
        type: "success",
        text: "Đã gửi số điện thoại! Chúng tôi sẽ gọi tư vấn sớm.",
      });
      setPopupPhone("");
      window.setTimeout(() => {
        closeLeadPopup();
      }, 1500);
    } catch {
      setPopupStatus({
        type: "error",
        text: "Gửi thất bại, vui lòng thử lại sau.",
      });
    }
  };

  const cleanHotline = hotlinePhone.replace(/\D/g, "");
  const cleanZalo = zaloPhone.replace(/\D/g, "");

  return (
    <>
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-3">
        <a
          href={`tel:${cleanHotline}`}
          title={`Gọi điện ${hotlinePhone}`}
          aria-label={`Gọi điện ${hotlinePhone}`}
          className="group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl bg-[#C8161D] text-white shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-[#a81117] hover:shadow-xl"
        >
          <span className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-2xl bg-[#C8161D]/30" />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5 transition-transform duration-200 group-hover:scale-110"
          >
            <path
              fillRule="evenodd"
              d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z"
              clipRule="evenodd"
            />
          </svg>
        </a>

        <a
          href={`https://zalo.me/${cleanZalo}`}
          target="_blank"
          rel="noopener noreferrer"
          title={`Chat Zalo ${zaloPhone}`}
          aria-label={`Chat Zalo ${zaloPhone}`}
          className="group flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-[#0068FF]/25 bg-white shadow-lg transition duration-200 hover:-translate-y-0.5 hover:border-[#0068FF] hover:shadow-xl"
        >
          <span className="text-xs font-black tracking-tight text-[#0068FF] transition-transform duration-200 group-hover:scale-105">
            Zalo
          </span>
        </a>
      </div>

      {showLeadPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-xl rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-dashed border-emerald-900/15 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="h-6 w-1 rounded-full bg-emerald-700" />
                <h3 className="text-xl font-extrabold tracking-tight text-emerald-950 sm:text-2xl">
                  Đăng ký nhận thông tin
                </h3>
              </div>
              <button
                type="button"
                onClick={closeLeadPopup}
                aria-label="Đóng popup"
                className="cursor-pointer rounded-lg px-2 py-1 text-sm font-bold text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-900"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setPopupStatus(null);
                  setShowPhoneInput((prev) => !prev);
                }}
                className="w-full cursor-pointer rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-800"
              >
                Tư vấn cho tôi qua điện thoại
              </button>

              {showPhoneInput && (
                <form
                  onSubmit={handlePopupPhoneSubmit}
                  className="rounded-xl border border-emerald-900/15 bg-emerald-50/40 p-3.5"
                >
                  {popupStatus && (
                    <div
                      className={`mb-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                        popupStatus.type === "success"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {popupStatus.text}
                    </div>
                  )}
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      type="tel"
                      value={popupPhone}
                      onChange={(e) => setPopupPhone(e.target.value)}
                      placeholder="Số điện thoại *"
                      aria-label="Số điện thoại *"
                      autoFocus
                      className="flex-1 rounded-lg border border-emerald-900/20 bg-white px-3.5 py-2.5 text-sm text-emerald-950 placeholder:text-emerald-900/45 focus:border-emerald-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={createContactMutation.isPending}
                      className="cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {createContactMutation.isPending
                        ? "Đang gửi..."
                        : "Đăng ký"}
                    </button>
                  </div>
                </form>
              )}

              <a
                href={`https://zalo.me/${cleanZalo}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeLeadPopup}
                className="block w-full cursor-pointer rounded-xl bg-emerald-700 px-5 py-3.5 text-center text-sm font-bold text-white shadow-xs transition hover:bg-emerald-800"
              >
                Tôi muốn chat Zalo để hỏi thêm
              </a>

              <button
                type="button"
                onClick={closeLeadPopup}
                className="w-full cursor-pointer rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-800"
              >
                Không, tôi chỉ đang tham khảo thông tin
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
