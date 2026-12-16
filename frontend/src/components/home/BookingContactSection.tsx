"use client";

import { useState } from "react";
import { useCreateContactRequestMutation } from "@/hooks/useContactRequests";

interface BookingContactSectionProps {
  subject: string;
  onSubjectChange: (value: string) => void;
  imageSrc?: string;
}

export default function BookingContactSection({
  subject,
  onSubjectChange,
  imageSrc = "/logo-about.webp",
}: BookingContactSectionProps) {
  const createContactMutation = useCreateContactRequestMutation();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isSubmitting = createContactMutation.isPending;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitStatus(null);

    if (!fullName.trim() || !phone.trim()) {
      setSubmitStatus({
        type: "error",
        text: "Vui lòng nhập họ tên và số điện thoại.",
      });
      return;
    }

    try {
      await createContactMutation.mutateAsync({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      setSubmitStatus({
        type: "success",
        text: "Đăng ký đặt lịch thành công! Chúng tôi sẽ liên hệ xác nhận sớm nhất.",
      });
      setFullName("");
      setPhone("");
      setEmail("");
      onSubjectChange("");
      setMessage("");
    } catch {
      setSubmitStatus({
        type: "error",
        text: "Gửi thông tin thất bại, vui lòng thử lại sau.",
      });
    }
  };

  return (
    <section id="contact" className="border-t border-emerald-950/10 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          {/* Cột trái: Hình ảnh publish (/logo-about.webp) */}
          <div className="flex h-full items-center justify-center">
            <div className="w-full overflow-hidden rounded-2xl border border-emerald-950/10 bg-[#F2F7F3] p-4 shadow-xs sm:p-6">
              <img
                src={imageSrc}
                alt="Không gian và dịch vụ Spa"
                className="h-full max-h-[540px] w-full rounded-xl object-contain"
              />
            </div>
          </div>

          {/* Cột phải: Form đặt lịch */}
          <div className="rounded-2xl bg-[#0D3B28] p-6 text-white shadow-lg sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              ĐẶT LỊCH HẸN VỚI CHÚNG TÔI TẠI ĐÂY
            </h2>
            <p className="mt-1.5 text-sm text-emerald-100/90">
              Bạn có thể đăng ký đặt lịch trước với chúng tôi tại đây
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {submitStatus && (
                <div
                  className={`rounded-lg px-4 py-3 text-sm ${
                    submitStatus.type === "success"
                      ? "border border-emerald-300/40 bg-emerald-500/20 text-emerald-100"
                      : "border border-red-300/40 bg-red-500/20 text-red-100"
                  }`}
                >
                  {submitStatus.text}
                </div>
              )}

              <div>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Họ và tên *"
                  aria-label="Họ và tên"
                  className="w-full rounded-md border border-transparent bg-[#1E563E] px-4 py-3 text-sm text-white placeholder:text-emerald-100/75 focus:border-emerald-300 focus:bg-[#246549] focus:outline-none"
                />
              </div>

              <div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Số điện thoại *"
                  aria-label="Số điện thoại"
                  className="w-full rounded-md border border-transparent bg-[#1E563E] px-4 py-3 text-sm text-white placeholder:text-emerald-100/75 focus:border-emerald-300 focus:bg-[#246549] focus:outline-none"
                />
              </div>

              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  aria-label="Email"
                  className="w-full rounded-md border border-transparent bg-[#1E563E] px-4 py-3 text-sm text-white placeholder:text-emerald-100/75 focus:border-emerald-300 focus:bg-[#246549] focus:outline-none"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => onSubjectChange(e.target.value)}
                  placeholder="Dịch vụ / khung giờ mong muốn"
                  aria-label="Dịch vụ / khung giờ mong muốn"
                  className="w-full rounded-md border border-transparent bg-[#1E563E] px-4 py-3 text-sm text-white placeholder:text-emerald-100/75 focus:border-emerald-300 focus:bg-[#246549] focus:outline-none"
                />
              </div>

              <div>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Lời nhắn hoặc yêu cầu đặt lịch của bạn"
                  aria-label="Lời nhắn hoặc yêu cầu đặt lịch của bạn"
                  className="w-full rounded-md border border-transparent bg-[#1E563E] px-4 py-3 text-sm text-white placeholder:text-emerald-100/75 focus:border-emerald-300 focus:bg-[#246549] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full cursor-pointer rounded-md bg-emerald-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Đang gửi..." : "ĐĂNG KÝ ĐẶT LỊCH"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
