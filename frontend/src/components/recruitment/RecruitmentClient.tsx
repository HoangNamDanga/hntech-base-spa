"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";
import FloatingContactAndLeadPopup from "@/components/home/FloatingContactAndLeadPopup";
import { useCreateContactRequestMutation } from "@/hooks/useContactRequests";
import { useSettingsQuery } from "@/hooks/useSettings";
import { useCart } from "@/context/CartContext";

interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  workType: string;
  salary: string;
  summary: string;
  requirements: string[];
  benefits: string[];
}

const JOB_OPENINGS: JobOpening[] = [
  {
    id: "ktv-spa-cham-soc-da",
    title: "Kỹ thuật viên Spa & Trị liệu dưỡng sinh",
    department: "Chuyên môn Spa",
    location: "Hà Nội",
    workType: "Toàn thời gian / Ca xoay",
    salary: "8.000.000đ – 15.000.000đ + % dịch vụ & tips",
    summary:
      "Thực hiện các liệu trình chăm sóc da mặt, phục hồi da, massage thư giãn và trị liệu cổ vai gáy theo quy trình chuẩn của Spa.",
    requirements: [
      "Yêu thích ngành làm đẹp, chăm sóc sức khỏe và phục vụ khách hàng tận tâm.",
      "Có kinh nghiệm làm KTV Spa là lợi thế; chưa có kinh nghiệm sẽ được đào tạo bài bản.",
      "Tác phong gọn gàng, sạch sẽ, trung thực và đúng giờ.",
    ],
    benefits: [
      "Lương cứng + hoa hồng dịch vụ/liệu trình + thưởng hiệu suất minh bạch.",
      "Được đào tạo nâng cao tay nghề liên tục.",
      "Hỗ trợ ăn ca, nghỉ phép và chế độ lễ Tết theo quy định.",
    ],
  },
  {
    id: "tu-van-vien-cham-soc-khach-hang",
    title: "Chuyên viên Tư vấn liệu trình & Chăm sóc khách hàng",
    department: "Kinh doanh & CSKH",
    location: "Hà Nội",
    workType: "Toàn thời gian",
    salary: "8.500.000đ – 18.000.000đ (Lương cứng + KPI)",
    summary:
      "Tư vấn liệu trình phù hợp cho khách hàng đặt lịch, theo dõi trải nghiệm sau liệu trình và duy trì mối quan hệ khách hàng thân thiết.",
    requirements: [
      "Giao tiếp nhẹ nhàng, khéo léo, lắng nghe tốt và thuyết phục tự nhiên.",
      "Có kinh nghiệm tư vấn Spa, thẩm mỹ hoặc CSKH là một lợi thế.",
      "Chủ động, kiên nhẫn và có tinh thần trách nhiệm cao.",
    ],
    benefits: [
      "Thu nhập hấp dẫn theo năng lực và doanh số.",
      "Môi trường làm việc thân thiện, chuyên nghiệp.",
      "Được trải nghiệm dịch vụ/ưu đãi nội bộ cho nhân viên.",
    ],
  },
  {
    id: "le-tan-dieu-phoi-lich",
    title: "Lễ tân & Điều phối lịch hẹn",
    department: "Vận hành",
    location: "Hà Nội",
    workType: "Toàn thời gian / Ca linh hoạt",
    salary: "7.500.000đ – 11.000.000đ + phụ cấp",
    summary:
      "Đón tiếp khách hàng tại Spa, xác nhận và sắp xếp lịch hẹn, hỗ trợ thanh toán và phối hợp nhịp nhàng với đội ngũ KTV.",
    requirements: [
      "Ngoại hình ưa nhìn, giọng nói dễ nghe, thái độ niềm nở.",
      "Thành thạo tin học văn phòng cơ bản và ghi nhận thông tin nhanh nhẹn.",
      "Cẩn thận, linh hoạt xử lý tình huống tại quầy.",
    ],
    benefits: [
      "Lương ổn định, thưởng chuyên cần và thưởng lễ Tết.",
      "Lộ trình thăng tiến rõ ràng trong mảng vận hành/quản lý ca.",
      "Đầy đủ chế độ phúc lợi theo chính sách của Spa.",
    ],
  },
];

const DEFAULT_HOTLINE_PHONE = "0845628668";
const DEFAULT_ZALO_PHONE = "0845628668";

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

export default function RecruitmentClient() {
  const { totalItems } = useCart();
  const { data: settings = [] } = useSettingsQuery({
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });
  const createContactRequestMutation = useCreateContactRequestMutation();

  const [selectedPosition, setSelectedPosition] = useState(
    JOB_OPENINGS[0]?.title || "Ứng tuyển Spa",
  );
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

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

  const handleSelectJob = (title: string) => {
    setSelectedPosition(title);
    setSubmitSuccess(null);
    setSubmitError(null);
    document
      .getElementById("apply-form")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmitApplication = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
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

    const jobSubject = `Tuyển dụng: ${selectedPosition}`;
    const composedMessage = [
      `Ứng tuyển vị trí: ${selectedPosition}`,
      note.trim() ? `Kinh nghiệm / Ghi chú: ${note.trim()}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      await createContactRequestMutation.mutateAsync({
        fullName: trimmedName,
        phone: trimmedPhone,
        email: email.trim(),
        subject: jobSubject,
        message: composedMessage,
      });

      setSubmitSuccess(
        `Đã gửi thông tin ứng tuyển vị trí "${selectedPosition}". Bộ phận nhân sự sẽ liên hệ với bạn sớm nhất.`,
      );
      setFullName("");
      setPhone("");
      setEmail("");
      setNote("");
    } catch (err) {
      setSubmitError(
        extractErrorMessage(
          err,
          "Không thể gửi hồ sơ ứng tuyển lúc này. Bạn có thể gọi hotline hoặc liên hệ trực tiếp.",
        ),
      );
    }
  };

  const submitting = createContactRequestMutation.isPending;

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar cartCount={totalItems} cartHref="/gio-hang" />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-emerald-700">
          <Link href="/home" className="hover:text-emerald-900">
            &larr; Trang chủ
          </Link>
          <span className="text-emerald-950/30">/</span>
          <span>Tuyển dụng</span>
        </div>

        {/* Header giới thiệu tuyển dụng */}
        <section className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Gia nhập đội ngũ HNTech Spa
          </p>
          <h1 className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl">
            TUYỂN DỤNG NHÂN SỰ SPA &amp; CHĂM SÓC KHÁCH HÀNG
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-emerald-900/75 sm:text-base">
            Chúng tôi tìm kiếm những đồng nghiệp tận tâm, yêu thích chăm sóc sức
            khỏe và làm đẹp, mong muốn gắn bó và phát triển lâu dài trong môi
            trường làm việc chuyên nghiệp tại Hà Nội.
          </p>
        </section>

        {/* Danh sách vị trí & Form ứng tuyển */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {JOB_OPENINGS.map((job) => (
              <article
                key={job.id}
                className="rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {job.department}
                  </span>
                  <span className="text-xs font-semibold text-emerald-900/70">
                    {job.location} &bull; {job.workType}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold text-emerald-950">
                  {job.title}
                </h2>
                <p className="mt-1.5 text-sm font-extrabold text-emerald-800">
                  Thu nhập: {job.salary}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-emerald-900/80">
                  {job.summary}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-emerald-950/10 pt-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                      Yêu cầu công việc
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-emerald-900/80">
                      {job.requirements.map((req) => (
                        <li key={req} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-700" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                      Quyền lợi
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-emerald-900/80">
                      {job.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 border-t border-emerald-950/10 pt-4">
                  <button
                    type="button"
                    onClick={() => handleSelectJob(job.title)}
                    className="cursor-pointer rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
                  >
                    Ứng tuyển vị trí này
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Form ứng tuyển nhanh */}
          <div className="lg:col-span-5">
            <div
              id="apply-form"
              className="sticky top-24 rounded-2xl bg-[#08452A] p-6 text-white shadow-sm sm:p-7"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Nộp hồ sơ nhanh
              </p>
              <h2 className="mt-1 text-xl font-bold">ĐĂNG KÝ ỨNG TUYỂN</h2>
              <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                Để lại thông tin liên hệ và vị trí mong muốn, đội ngũ nhân sự sẽ
                trao đổi trực tiếp với bạn.
              </p>

              <form
                onSubmit={(e) => void handleSubmitApplication(e)}
                className="mt-5 space-y-3.5"
              >
                {submitSuccess && (
                  <div className="rounded-xl border border-emerald-300/30 bg-emerald-900/85 px-3.5 py-2.5 text-xs font-medium text-emerald-100">
                    {submitSuccess}
                  </div>
                )}

                {submitError && (
                  <div className="rounded-xl border border-rose-300/30 bg-rose-950/85 px-3.5 py-2.5 text-xs font-medium text-rose-100">
                    {submitError}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-100">
                    Vị trí ứng tuyển
                  </label>
                  <select
                    value={selectedPosition}
                    onChange={(e) => setSelectedPosition(e.target.value)}
                    className="w-full rounded-xl border border-emerald-200/20 bg-[#19563B] px-3.5 py-2.5 text-sm text-white focus:border-emerald-300 focus:outline-none"
                  >
                    {JOB_OPENINGS.map((job) => (
                      <option
                        key={job.id}
                        value={job.title}
                        className="bg-[#08452A] text-white"
                      >
                        {job.title}
                      </option>
                    ))}
                    <option
                      value="Vị trí khác tại Spa"
                      className="bg-[#08452A] text-white"
                    >
                      Vị trí khác tại Spa
                    </option>
                  </select>
                </div>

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

                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Kinh nghiệm làm việc, ca làm mong muốn hoặc giới thiệu ngắn"
                  className="w-full rounded-xl border border-emerald-200/15 bg-[#19563B] px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-100/65 focus:border-emerald-300 focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-xl bg-[#059669] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#047857] disabled:opacity-60"
                >
                  {submitting ? "Đang gửi hồ sơ..." : "Gửi thông tin ứng tuyển"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <FloatingContactAndLeadPopup
        hotlinePhone={hotlinePhone}
        zaloPhone={zaloPhone}
      />

      <HomeFooter />
    </div>
  );
}
