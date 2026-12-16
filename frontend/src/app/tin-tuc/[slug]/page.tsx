import { Suspense } from "react";
import NewsDetailLoader from "./NewsDetailLoader";

interface NewsDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default function NewsDetailPage({ params }: NewsDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7FAF7] px-4 py-12 text-center text-sm text-emerald-900/70">
          Đang tải nội dung bài viết...
        </div>
      }
    >
      <NewsDetailLoader params={params} />
    </Suspense>
  );
}
