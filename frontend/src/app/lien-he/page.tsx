import { Suspense } from "react";
import ContactPageClient from "@/components/contact/ContactPageClient";
import HomeNavbar from "@/components/layout/HomeNavbar";
import HomeFooter from "@/components/layout/HomeFooter";

function ContactPageFallback() {
  return (
    <div className="min-h-screen bg-[#F7FAF7] text-emerald-950">
      <HomeNavbar showCart={false} cartCount={0} cartHref="/gio-hang" />
      <div className="h-48 w-full animate-pulse bg-emerald-950/10 sm:h-60" />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="space-y-6 rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xs sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
            <div className="space-y-3 lg:col-span-6">
              <div className="h-7 w-44 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-full animate-pulse rounded-md bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded-md bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded-md bg-slate-100" />
              <div className="h-24 w-full animate-pulse rounded-md bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded-md bg-slate-200" />
            </div>
          </div>
          <div className="h-[340px] w-full animate-pulse rounded-xl bg-slate-200/80 sm:h-[420px]" />
        </div>
      </main>
      <HomeFooter />
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<ContactPageFallback />}>
      <ContactPageClient />
    </Suspense>
  );
}
