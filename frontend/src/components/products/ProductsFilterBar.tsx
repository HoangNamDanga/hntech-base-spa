"use client";

import React from "react";

export interface ProductCategoryOption {
  id: number | string;
  name: string;
  slug?: string;
  depth?: number;
}

export type SortOption = "newest" | "price_asc" | "price_desc" | "featured";

export type StockFilter = "all" | "featured" | "in_stock";

interface ProductsFilterBarProps {
  keyword: string;
  selectedCategory: string;
  stockFilter: StockFilter;
  sortBy: SortOption;
  categories: ProductCategoryOption[];
  totalCount: number;
  onKeywordChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStockFilterChange: (value: StockFilter) => void;
  onSortChange: (value: SortOption) => void;
  onReset: () => void;
}

export function ProductsFilterBar({
  keyword,
  selectedCategory,
  stockFilter,
  sortBy,
  categories,
  totalCount,
  onKeywordChange,
  onCategoryChange,
  onStockFilterChange,
  onSortChange,
  onReset,
}: ProductsFilterBarProps) {
  const hasActiveFilter =
    Boolean(keyword.trim()) ||
    Boolean(selectedCategory) ||
    stockFilter !== "all" ||
    sortBy !== "newest";

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Tìm kiếm */}
        <div className="md:col-span-5">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tìm kiếm sản phẩm
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="Nhập tên, mã SKU, dung lượng (32700, 12V, Vision...)"
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-800 outline-none focus:border-[#16a34a]"
          />
        </div>

        {/* Danh mục */}
        <div className="md:col-span-4">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Danh mục sản phẩm
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#16a34a]"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => {
              const value = cat.slug || String(cat.id);
              return (
                <option key={`${cat.id}-${value}`} value={value}>
                  {"— ".repeat(cat.depth || 0)}
                  {cat.name}
                </option>
              );
            })}
          </select>
        </div>

        {/* Sắp xếp */}
        <div className="md:col-span-3">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Sắp xếp theo
          </label>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-[#16a34a]"
          >
            <option value="newest">Mới nhất</option>
            <option value="featured">Nổi bật trước</option>
            <option value="price_asc">Giá: Thấp đến cao</option>
            <option value="price_desc">Giá: Cao đến thấp</option>
          </select>
        </div>
      </div>

      {/* Bộ lọc nhanh + số lượng */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "all", label: "Tất cả" },
              { key: "featured", label: "Nổi bật" },
              { key: "in_stock", label: "Còn hàng" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStockFilterChange(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                stockFilter === tab.key
                  ? "bg-emerald-50 text-[#15803d] ring-1 ring-[#16a34a]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>

        <div className="text-xs font-medium text-slate-500">
          Hiển thị{" "}
          <span className="font-bold text-slate-900">{totalCount}</span> sản
          phẩm
        </div>
      </div>
    </div>
  );
}
