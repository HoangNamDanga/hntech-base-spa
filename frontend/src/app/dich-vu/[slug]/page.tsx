import { Suspense } from "react";
import ServiceDetailClient from "@/components/services/ServiceDetailClient";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function ServiceSlugBoundary({ params }: ServiceDetailPageProps) {
  const { slug } = await params;
  return <ServiceDetailClient slug={decodeURIComponent(slug || "")} />;
}

export default function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7FAF7] px-4 py-12 text-center text-sm text-emerald-900/70">
          Đang tải chi tiết dịch vụ...
        </div>
      }
    >
      <ServiceSlugBoundary params={params} />
    </Suspense>
  );
}
