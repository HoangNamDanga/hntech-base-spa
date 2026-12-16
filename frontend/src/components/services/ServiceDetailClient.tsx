"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";
import {
  useServiceItemBySlugQuery,
  useServiceItemsQuery,
} from "@/hooks/useServiceItems";
import { useCreateContactRequestMutation } from "@/hooks/useContactRequests";
import { useSettingsQuery } from "@/hooks/useSettings";
import { uploadService } from "@/services/uploadService";
import { useCart } from "@/context/CartContext";

const DEFAULT_HOTLINE_PHONE = "0845628668";
const DEFAULT_ZALO_PHONE = "0845628668";

function formatPriceVnd(price?: number | null): string | undefined {
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    return undefined;
  }
  return `${price.toLocaleString("vi-VN")}đ`;
}

function extractErrorMessage(err: unknown, fallback: string): string {
  if (!err || typeof err !== "object") return fallback;
  const anyErr = err as {
    response?: { data?: { message?: string; title?: string } };
    message?: string;
  };
  return (
    anyErr.response?.data?.message ||
    anyErr.response?.data?.title ||
    anyErr.message ||
    fallback
  );
}

interface ServiceDetailClientProps {
  slug: string;
}

export default function ServiceDetailClient({
  slug,
}: ServiceDetailClientProps) {
  const router = useRouter();
  const { totalItems } = useCart();

  const { data: detailFromQuery, isLoading: isDetailLoading } =
    useServiceItemBySlugQuery(slug, { retry: false });
  const { data: allServices = [], isLoading: isListLoading } =
    useServiceItemsQuery({ isActive: true });
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const createContactRequestMutation = useCreateContactRequestMutation();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const activeServices = useMemo(
    () => allServices.filter((item) => item.isActive !== false),
    [allServices],
  );

  const service = useMemo(() => {
    const matchedFromList =
      activeServices.find(
        (item) => item.slug === slug || String(item.id) === slug,
      ) ?? null;

    if (detailFromQuery && detailFromQuery.isActive !== false) {
      return detailFromQuery;
    }
    return matchedFromList;
  }, [detailFromQuery, activeServices, slug]);

  const serviceTitle = service?.title || "Dịch vụ Spa";

  useEffect(() => {
    setSubject(serviceTitle);
    setSubmitSuccess(null);
    setSubmitError(null);
  }, [service?.id, serviceTitle, slug]);

  const relatedServices = useMemo(() => {
    return activeServices
      .filter(
        (item) =>
          item.slug !== slug &&
          String(item.id) !== slug &&
          (!service || item.id !== service.id),
      )
      .slice(0, 3);
  }, [activeServices, slug, service]);

  const { hotlinePhone, zaloPhone } = useMemo(() => {
    const hotlineItem = settings.find(
      (s) =>
        s.key?.toLowerCase().includes("hotline") ||
        s.key?.toLowerCase().includes("phone"),
    );
    const zaloItem = settings.find((s) =>
      s.key?.toLowerCase().includes("zalo"),
    );

    return {
      hotlinePhone: hotlineItem?.value || DEFAULT_HOTLINE_PHONE,
      zaloPhone: zaloItem?.value || DEFAULT_ZALO_PHONE,
    };
  }, [settings]);

  const isLoading = !service && (isDetailLoading || isListLoading);
  const imgUrl = service?.imageUrl
    ? uploadService.resolveImageUrl(service.imageUrl)
    : null;
  const hasDiscount =
    typeof service?.discountPrice === "number" &&
    service.discountPrice > 0 &&
    typeof service?.price === "number" &&
    service.discountPrice < service.price;
  const finalPriceLabel = formatPriceVnd(
    hasDiscount ? service?.discountPrice : service?.price,
  );
  const originalPriceLabel = hasDiscount
    ? formatPriceVnd(service?.price)
    : undefined;

  const handleBookService = () => {
    setSubmitSuccess(null);
    setSubmitError(null);
    setSubject((prev) => prev.trim() || serviceTitle);
    setBookingOpen((prev) => !prev);
  };

  const handleGoHomeContact = () => {
    const targetSubject = subject.trim() || serviceTitle;
    router.push(`/home?subject=${encodeURIComponent(targetSubject)}#contact`);
  };

  const handleSubmitBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitSuccess(null);
    setSubmitError(null);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setSubmitError("Vui lòng nhập họ và tên.");
      return;
    }
    if (!trimmedPhone) {
      setSubmitError("Vui lòng nhập số điện thoại liên hệ.");
      return;
    }

    const finalSubject = subject.trim() || serviceTitle;

    try {
      await createContactRequestMutation.mutateAsync({
        fullName: trimmedName,
        phone: trimmedPhone,
        email: email.trim(),
        subject: finalSubject,
        message: message.trim(),
      });

      setSubmitSuccess(
        `Đã gửi yêu cầu đặt lịch cho "${finalSubject}". Spa sẽ liên hệ xác nhận sớm nhất.`,
      );
      setFullName("");
      setPhone("");
      setEmail("");
      setSubject(serviceTitle);
      setMessage("");
    } catch (err) {
      setSubmitError(
        extractErrorMessage(
          err,
          "Không thể gửi yêu cầu đặt lịch lúc này. Vui lòng thử lại hoặc gọi hotline.",
        ),
      );
    }
  };

  const submitting = createContactRequestMutation.isPending;

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar showCart={true} cartCount={totalItems} cartHref="/gio-hang" />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <Link href="/dich-vu" className="hover:text-emerald-900">
            &larr; Dịch vụ Spa
          </Link>
          <span className="text-emerald-950/30">/</span>
          <Link href="/home" className="hover:text-emerald-900">
            Trang chủ
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center text-sm text-emerald-900/70">
            Đang tải chi tiết dịch vụ...
          </div>
        ) : !service ? (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-10 text-center">
            <h1 className="text-xl font-bold text-emerald-950">
              Không tìm thấy dịch vụ
            </h1>
            <p className="mt-2 text-sm text-emerald-900/70">
              Dịch vụ có thể đã tạm ngừng hoặc đường dẫn không tồn tại.
            </p>
            <Link
              href="/dich-vu"
              className="mt-5 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-800"
            >
              Xem tất cả dịch vụ
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-slate-50">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={service.title}
                      className="aspect-4/3 w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-4/3 w-full items-center justify-center bg-emerald-50 text-sm font-medium text-emerald-800/60">
                      Chưa có hình ảnh
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                      {service.categoryTitle || "Dịch vụ Spa"}
                    </span>
                    {service.durationOrUnit && (
                      <span className="inline-block rounded-md bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                        {service.durationOrUnit}
                      </span>
                    )}
                  </div>

                  <h1 className="mt-3 text-2xl font-bold leading-snug text-emerald-950 sm:text-3xl">
                    {service.title}
                  </h1>

                  {finalPriceLabel && (
                    <div className="mt-4 flex flex-wrap items-baseline gap-3 border-y border-emerald-950/10 py-3.5">
                      <span className="text-2xl font-extrabold text-emerald-800">
                        {finalPriceLabel}
                      </span>
                      {originalPriceLabel && (
                        <span className="text-sm text-slate-400 line-through">
                          {originalPriceLabel}
                        </span>
                      )}
                    </div>
                  )}

                  {service.shortDescription && (
                    <p className="mt-4 text-sm leading-relaxed text-emerald-900/80 sm:text-base">
                      {service.shortDescription}
                    </p>
                  )}
                </div>

                <div className="mt-6 border-t border-emerald-950/10 pt-5">
                  <button
                    type="button"
                    onClick={handleBookService}
                    className="w-full cursor-pointer rounded-xl bg-emerald-700 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
                  >
                    {bookingOpen
                      ? "Thu gọn form đặt lịch"
                      : "Đặt lịch liệu trình này"}
                  </button>

                  {bookingOpen && (
                    <form
                      id="booking-form"
                      onSubmit={(e) => void handleSubmitBooking(e)}
                      className="mt-4 space-y-3 rounded-2xl bg-[#08452A] p-5 text-white shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                          Đăng ký đặt lịch trực tiếp
                        </p>
                        <button
                          type="button"
                          onClick={handleGoHomeContact}
                          className="cursor-pointer text-[11px] font-semibold text-emerald-200 hover:underline"
                        >
                          Mở form tại trang chủ &rarr;
                        </button>
                      </div>

                      {submitSuccess && (
                        <div className="rounded-xl border border-emerald-300/30 bg-emerald-900/80 px-3.5 py-2.5 text-xs font-medium text-emerald-100">
                          {submitSuccess}
                        </div>
                      )}

                      {submitError && (
                        <div className="rounded-xl border border-rose-300/30 bg-rose-950/80 px-3.5 py-2.5 text-xs font-medium text-rose-100">
                          {submitError}
                        </div>
                      )}

                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Họ và tên *"
                        className="w-full rounded-xl border border-emerald-200/15 bg-[#19563B] px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-100/65 focus:border-emerald-300 focus:outline-none"
                      />

                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Số điện thoại *"
                        className="w-full rounded-xl border border-emerald-200/15 bg-[#19563B] px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-100/65 focus:border-emerald-300 focus:outline-none"
                      />

                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                        className="w-full rounded-xl border border-emerald-200/15 bg-[#19563B] px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-100/65 focus:border-emerald-300 focus:outline-none"
                      />

                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Dịch vụ / khung giờ mong muốn"
                        className="w-full rounded-xl border border-emerald-200/15 bg-[#19563B] px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-100/65 focus:border-emerald-300 focus:outline-none"
                      />

                      <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Lời nhắn hoặc yêu cầu đặt lịch của bạn"
                        className="w-full rounded-xl border border-emerald-200/15 bg-[#19563B] px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-100/65 focus:border-emerald-300 focus:outline-none"
                      />

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full cursor-pointer rounded-xl bg-[#059669] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#047857] disabled:opacity-60"
                      >
                        {submitting
                          ? "Đang gửi đặt lịch..."
                          : "Đăng ký đặt lịch"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>

            {service.content && (
              <div className="mt-10 border-t border-emerald-950/10 pt-8">
                <h2 className="mb-4 text-lg font-bold text-emerald-950">
                  Quy trình &amp; Chi tiết liệu trình
                </h2>
                <div
                  className="max-w-none text-sm leading-relaxed text-slate-800 sm:text-base [&_figcaption]:mt-1.5 [&_figcaption]:text-center [&_figcaption]:text-xs [&_figcaption]:italic [&_figcaption]:text-slate-500 [&_figure]:my-4 [&_h2]:mb-2.5 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-emerald-950 [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-emerald-950 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2.5 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
                  dangerouslySetInnerHTML={{ __html: service.content }}
                />
              </div>
            )}
          </div>
        )}

        {relatedServices.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-lg font-bold text-emerald-950">
              Dịch vụ Spa liên quan
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedServices.map((item) => {
                const itemImg = item.imageUrl
                  ? uploadService.resolveImageUrl(item.imageUrl)
                  : null;
                const itemPrice = formatPriceVnd(
                  item.discountPrice && item.discountPrice > 0
                    ? item.discountPrice
                    : item.price,
                );

                return (
                  <Link
                    key={item.id}
                    href={`/dich-vu/${encodeURIComponent(item.slug)}`}
                    className="group overflow-hidden rounded-2xl border border-emerald-950/10 bg-white p-4 shadow-xs transition hover:shadow-md"
                  >
                    {itemImg && (
                      <div className="aspect-4/3 w-full overflow-hidden rounded-xl bg-slate-50">
                        <img
                          src={itemImg}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <h3 className="mt-3 line-clamp-2 text-base font-bold text-emerald-950 group-hover:text-emerald-700">
                      {item.title}
                    </h3>
                    {itemPrice && (
                      <p className="mt-1.5 text-sm font-extrabold text-emerald-800">
                        {itemPrice}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <FloatingContactAndLeadPopup
        hotlinePhone={hotlinePhone}
        zaloPhone={zaloPhone}
      />

      <HomeFooter />
    </div>
  );
}
