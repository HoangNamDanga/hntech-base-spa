import { Suspense } from "react";
import ServicesCatalogClient from "@/components/services/ServicesCatalogClient";

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7FAF7] px-4 py-12 text-center text-sm text-emerald-900/70">
          Đang tải danh sách dịch vụ Spa...
        </div>
      }
    >
      <ServicesCatalogClient />
    </Suspense>
  );
}
