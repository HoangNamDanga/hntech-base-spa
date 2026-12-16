import { Suspense } from "react";
import ProductDetailClient from "@/components/products/ProductDetailClient";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function ProductSlugBoundary({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  return <ProductDetailClient slug={decodeURIComponent(slug || "")} />;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7FAF7] px-4 py-12 text-center text-sm text-emerald-900/70">
          Đang tải chi tiết sản phẩm...
        </div>
      }
    >
      <ProductSlugBoundary params={params} />
    </Suspense>
  );
}
