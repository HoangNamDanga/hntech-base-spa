import { Suspense } from "react";
import ProductsCatalogClient from "@/components/products/ProductsCatalogClient";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";

function ProductsPageFallback() {
  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar showCart={false} cartCount={0} cartHref="/gio-hang" />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="h-3.5 w-36 animate-pulse rounded bg-emerald-100" />
            <div className="h-8 w-64 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-80 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-9 w-28 animate-pulse rounded-lg bg-white" />
        </div>

        <div className="mb-8 h-28 w-full animate-pulse rounded-2xl border border-emerald-950/10 bg-white" />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs"
            >
              <div className="aspect-4/3 w-full animate-pulse rounded-xl bg-slate-200/80" />
              <div className="mt-4 h-4 w-24 animate-pulse rounded bg-emerald-100" />
              <div className="mt-3 h-5 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="mt-2 h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="mt-5 h-9 w-full animate-pulse rounded-lg bg-slate-200/80" />
            </div>
          ))}
        </div>
      </main>
      <HomeFooter />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsPageFallback />}>
      <ProductsCatalogClient />
    </Suspense>
  );
}
