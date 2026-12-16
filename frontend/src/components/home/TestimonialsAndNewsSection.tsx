"use client";

import Link from "next/link";
import { uploadService } from "@/services/uploadService";

export interface NewsSummaryItem {
  id: number | string;
  title: string;
  slug?: string | null;
  summary?: string | null;
  imageUrl?: string | null;
  createdAt?: string | null;
  publishedAt?: string | null;
}

const TESTIMONIALS = [
  {
    name: "Minh Anh",
    role: "Khách hàng chăm sóc da",
    quote:
      "Không gian yên tĩnh, kỹ thuật viên tư vấn rất kỹ và làm nhẹ nhàng. Sau vài buổi da dịu và ẩm mượt hơn hẳn.",
  },
  {
    name: "Thanh Hương",
    role: "Khách hàng trị liệu thư giãn",
    quote:
      "Làm văn phòng hay bị đau mỏi vai gáy, đặt lịch trước rất tiện nên đến nơi là được phục vụ ngay, không phải chờ lâu.",
  },
  {
    name: "Ngọc Lan",
    role: "Khách hàng thân thiết",
    quote:
      "Thông tin dịch vụ và chi phí rõ ràng, nhân viên hỗ trợ nhiệt tình. Mình rất yên tâm khi giới thiệu cho người thân.",
  },
];

interface TestimonialsAndNewsSectionProps {
  newsList: NewsSummaryItem[];
}

function formatNewsDate(item: NewsSummaryItem): string | null {
  const raw = item.publishedAt || item.createdAt;
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function TestimonialsAndNewsSection({
  newsList,
}: TestimonialsAndNewsSectionProps) {
  const featuredPost = newsList[0];
  const sidePosts = newsList.slice(1, 4);

  return (
    <>
      <section
        id="testimonials"
        className="border-t border-emerald-950/10 bg-[#F2F7F3]"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Trải nghiệm thực tế
            </p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
              LỜI CẢM NHẬN CỦA KHÁCH HÀNG VỀ HNTECH SPA
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
              >
                <p className="text-sm italic leading-relaxed text-emerald-900/80">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="mt-4 border-t border-emerald-950/10 pt-3">
                  <div className="text-sm font-bold text-emerald-950">
                    {item.name}
                  </div>
                  <div className="text-xs text-emerald-700/80">{item.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="news" className="border-t border-emerald-950/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
            <div className="text-center sm:text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Cập nhật &amp; chia sẻ
              </p>
              <h2 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
                TIN TỨC MỚI NHẤT
              </h2>
            </div>
            <Link
              href="/tin-tuc"
              className="rounded-lg border border-emerald-800/20 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-900 transition hover:bg-emerald-50"
            >
              Xem tất cả
            </Link>
          </div>

          {!featuredPost ? (
            <div className="rounded-xl border border-dashed border-emerald-900/20 bg-emerald-50/40 p-8 text-center text-sm text-emerald-900/70">
              Chưa có bài viết nào.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* 1 bài viết nổi bật to nhất bên trái: tiêu đề & ngày đăng nằm trong ảnh */}
              <Link
                href={`/tin-tuc/${encodeURIComponent(featuredPost.slug || String(featuredPost.id))}`}
                className="group relative block min-h-[380px] overflow-hidden rounded-2xl border border-emerald-950/10 bg-slate-900 shadow-xs lg:col-span-7 lg:min-h-[450px]"
              >
                {featuredPost.imageUrl ? (
                  <img
                    src={uploadService.resolveImageUrl(featuredPost.imageUrl)}
                    alt={featuredPost.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full bg-emerald-950" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                  {formatNewsDate(featuredPost) && (
                    <span className="mb-2.5 inline-block rounded-md bg-white/15 px-2.5 py-1 text-xs font-medium text-white/90 backdrop-blur-xs">
                      {formatNewsDate(featuredPost)}
                    </span>
                  )}
                  <h3 className="line-clamp-3 text-xl font-bold leading-snug text-white transition-colors group-hover:text-emerald-200 sm:text-2xl">
                    {featuredPost.title}
                  </h3>
                </div>
              </Link>

              {/* 3 bài viết nhỏ bên phải: tiêu đề & ngày đăng nằm trong từng ảnh */}
              <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                {sidePosts.map((item) => {
                  const dateLabel = formatNewsDate(item);

                  return (
                    <Link
                      key={item.id}
                      href={`/tin-tuc/${encodeURIComponent(item.slug || String(item.id))}`}
                      className="group relative block h-36 overflow-hidden rounded-2xl border border-emerald-950/10 bg-slate-900 shadow-xs sm:h-36"
                    >
                      {item.imageUrl ? (
                        <img
                          src={uploadService.resolveImageUrl(item.imageUrl)}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full bg-emerald-950" />
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                        {dateLabel && (
                          <div className="mb-1 text-[11px] font-medium text-white/80">
                            {dateLabel}
                          </div>
                        )}
                        <h4 className="line-clamp-2 text-sm font-bold leading-snug text-white transition-colors group-hover:text-emerald-200 sm:text-base">
                          {item.title}
                        </h4>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
