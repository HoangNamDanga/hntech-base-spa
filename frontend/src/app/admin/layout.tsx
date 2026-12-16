"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/layout/AdminSidebar";
import { authService } from "@/services/authService";
import { isAdminUser } from "@/lib/auth";

function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.replace("/login");
      return;
    }

    if (!isAdminUser()) {
      router.replace("/home");
      return;
    }

    setAuthorized(true);
  }, [router]);

  if (!authorized) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900 md:flex-row">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <header className="hidden border-b border-slate-200 bg-white px-6 py-4 md:flex md:items-center md:justify-between">
          <h1 className="text-base font-semibold text-slate-800">
            Hệ thống quản trị nội dung
          </h1>
          <span className="text-xs font-medium text-slate-500">
            Quyền quản trị viên (Admin)
          </span>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <AdminGuard>{children}</AdminGuard>
        </main>
      </div>
    </div>
  );
}
