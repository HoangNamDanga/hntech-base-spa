"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShopHeader } from "../layout/ShopHeader";

interface ProductsPageShellProps {
  children: React.ReactNode;
}

export function ProductsPageShell({ children }: ProductsPageShellProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    router.push(
      trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products",
    );
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
      <ShopHeader
        sticky
        keyword={keyword}
        onKeywordChange={setKeyword}
        onSearchSubmit={handleSearchSubmit}
      />
      {children}
    </div>
  );
}
