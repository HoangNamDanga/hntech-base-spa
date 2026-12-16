"use client";

import React, { useMemo, useState } from "react";
import {
  CreateProductDto,
  ProductDto,
  UpdateProductDto,
} from "@/services/productService";
import { uploadService } from "@/services/uploadService";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useProductsQuery,
  useUpdateProductMutation,
} from "@/hooks/useProducts";
import { useCategoriesQuery } from "@/hooks/useCategories";

const EMPTY_FORM: CreateProductDto = {
  title: "",
  slug: "",
  sku: "",
  categoryId: 0,
  price: 0,
  compareAtPrice: null,
  stockQuantity: 10,
  thumbnailUrl: "",
  shortDescription: "",
  description: "",
  isFeatured: true,
  isActive: true,
};

function slugifyVietnamese(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function formatVnd(amount?: number | null): string {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return "0đ";
  }
  return `${Math.round(amount).toLocaleString("vi-VN")}đ`;
}

export default function ProductsManager() {
  const { data: products = [], isLoading: loading } = useProductsQuery();
  const { data: categories = [] } = useCategoriesQuery();
  const createProductMutation = useCreateProductMutation();
  const updateProductMutation = useUpdateProductMutation();
  const deleteProductMutation = useDeleteProductMutation();

  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [filterCategoryId, setFilterCategoryId] = useState<string>("all");
  const [form, setForm] = useState<CreateProductDto>(EMPTY_FORM);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const defaultCategoryId = useMemo(() => {
    const first = categories[0] as { id?: number } | undefined;
    return typeof first?.id === "number" ? first.id : 0;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return [...products]
      .filter((p) => {
        if (
          filterCategoryId !== "all" &&
          String(p.categoryId) !== filterCategoryId
        ) {
          return false;
        }
        if (!kw) return true;
        return (
          p.title?.toLowerCase().includes(kw) ||
          p.slug?.toLowerCase().includes(kw) ||
          p.sku?.toLowerCase().includes(kw) ||
          p.categoryName?.toLowerCase().includes(kw)
        );
      })
      .sort((a, b) => b.id - a.id);
  }, [products, keyword, filterCategoryId]);

  const saving =
    createProductMutation.isPending || updateProductMutation.isPending;

  const resetForm = () => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setSlugTouched(false);
    setForm({
      ...EMPTY_FORM,
      categoryId: defaultCategoryId,
    });
  };

  const handleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug:
        editingId === null && !slugTouched
          ? slugifyVietnamese(value)
          : prev.slug,
    }));
  };

  const handleEdit = (item: ProductDto) => {
    setFeedback(null);
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setSlugTouched(true);
    setForm({
      title: item.title || "",
      slug: item.slug || "",
      sku: item.sku || "",
      categoryId: item.categoryId || defaultCategoryId,
      price: Number(item.price) || 0,
      compareAtPrice:
        item.compareAtPrice !== undefined && item.compareAtPrice !== null
          ? Number(item.compareAtPrice)
          : null,
      stockQuantity: Number(item.stockQuantity) || 0,
      thumbnailUrl: item.thumbnailUrl || "",
      shortDescription: item.shortDescription || "",
      description: item.description || "",
      isFeatured: Boolean(item.isFeatured),
      isActive: Boolean(item.isActive),
    });
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    try {
      await deleteProductMutation.mutateAsync(id);
      if (editingId === id) {
        resetForm();
      } else {
        setConfirmDeleteId(null);
      }
      setFeedback({ type: "success", text: "Đã xóa sản phẩm." });
    } catch {
      setFeedback({ type: "error", text: "Xóa sản phẩm thất bại." });
    }
  };

  const handleToggleField = async (
    item: ProductDto,
    field: "isFeatured" | "isActive",
  ) => {
    setFeedback(null);
    const payload: UpdateProductDto = {
      title: item.title,
      slug: item.slug,
      sku: item.sku ?? null,
      categoryId: item.categoryId,
      price: Number(item.price) || 0,
      compareAtPrice: item.compareAtPrice ?? null,
      stockQuantity: Number(item.stockQuantity) || 0,
      thumbnailUrl: item.thumbnailUrl ?? null,
      shortDescription: item.shortDescription ?? null,
      description: item.description ?? null,
      isFeatured:
        field === "isFeatured" ? !item.isFeatured : Boolean(item.isFeatured),
      isActive: field === "isActive" ? !item.isActive : Boolean(item.isActive),
    };

    try {
      await updateProductMutation.mutateAsync({ id: item.id, payload });
    } catch {
      setFeedback({ type: "error", text: "Không cập nhật được trạng thái." });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFeedback(null);
    setUploading(true);
    try {
      const svc = uploadService as unknown as {
        upload?: (
          f: File,
        ) => Promise<string | { url?: string; imageUrl?: string }>;
        uploadImage?: (
          f: File,
        ) => Promise<string | { url?: string; imageUrl?: string }>;
      };
      const fn = svc.upload || svc.uploadImage;
      if (typeof fn === "function") {
        const res = await fn(file);
        const url =
          typeof res === "string" ? res : res?.url || res?.imageUrl || "";
        if (url) {
          setForm((prev) => ({ ...prev, thumbnailUrl: url }));
          setFeedback({
            type: "success",
            text: "Tải ảnh sản phẩm thành công.",
          });
        }
      } else {
        setFeedback({
          type: "error",
          text: "Chưa có hàm upload file trong uploadService, hãy nhập URL ảnh trực tiếp.",
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Tải ảnh lên thất bại." });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const title = form.title?.trim() || "";
    if (!title) {
      setFeedback({ type: "error", text: "Vui lòng nhập tên sản phẩm." });
      return;
    }

    const categoryId = Number(form.categoryId) || defaultCategoryId;
    if (!categoryId) {
      setFeedback({ type: "error", text: "Vui lòng chọn danh mục sản phẩm." });
      return;
    }

    const payload: CreateProductDto = {
      title,
      slug: form.slug?.trim() || slugifyVietnamese(title),
      sku: form.sku?.trim() || null,
      categoryId,
      price: Math.max(0, Number(form.price) || 0),
      compareAtPrice:
        form.compareAtPrice !== undefined &&
        form.compareAtPrice !== null &&
        Number(form.compareAtPrice) > 0
          ? Number(form.compareAtPrice)
          : null,
      stockQuantity: Math.max(0, Number(form.stockQuantity) || 0),
      thumbnailUrl: form.thumbnailUrl?.trim() || null,
      shortDescription: form.shortDescription?.trim() || null,
      description: form.description?.trim() || null,
      isFeatured: Boolean(form.isFeatured),
      isActive: Boolean(form.isActive),
    };

    try {
      if (editingId !== null) {
        await updateProductMutation.mutateAsync({ id: editingId, payload });
        setFeedback({ type: "success", text: "Cập nhật sản phẩm thành công." });
        resetForm();
      } else {
        await createProductMutation.mutateAsync(payload);
        setFeedback({ type: "success", text: "Thêm sản phẩm mới thành công." });
        resetForm();
      }
    } catch {
      setFeedback({ type: "error", text: "Lưu sản phẩm thất bại." });
    }
  };

  return (
    <div className="space-y-6">
      {/* Form Thêm / Sửa Sản phẩm */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Quản lý Sản phẩm Spa
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tạo mới, cập nhật giá bán, trạng thái nổi bật và hiển thị sản phẩm
              trên trang chủ lẫn giỏ hàng.
            </p>
          </div>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              + Thêm sản phẩm mới
            </button>
          )}
        </div>

        {feedback && (
          <div
            className={`mt-4 rounded-lg border px-4 py-2.5 text-sm font-medium ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tên sản phẩm *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ví dụ: Tinh chất phục hồi da chuyên sâu"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Danh mục *
            </label>
            <select
              value={form.categoryId || ""}
              onChange={(e) =>
                setForm({ ...form, categoryId: Number(e.target.value) || 0 })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => {
                const c = cat as { id: number; title?: string; name?: string };
                return (
                  <option key={c.id} value={c.id}>
                    {c.title || c.name || `Danh mục #${c.id}`}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Giá bán (VNĐ) *
            </label>
            <input
              type="number"
              min={0}
              step="any"
              required
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: Number(e.target.value) || 0 })
              }
              placeholder="650000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Giá so sánh / niêm yết (VNĐ)
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={form.compareAtPrice ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  compareAtPrice:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              placeholder="800000"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Slug (URL)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.slug || ""}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm({ ...form, slug: e.target.value });
                }}
                placeholder="tinh-chat-phuc-hoi-da-chuyen-sau"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    slug: slugifyVietnamese(prev.title),
                  }))
                }
                className="shrink-0 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Tạo slug
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mã SKU &amp; Tồn kho
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={form.sku || ""}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="SKU-001"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />
              <input
                type="number"
                min={0}
                value={form.stockQuantity ?? 0}
                onChange={(e) =>
                  setForm({
                    ...form,
                    stockQuantity: Number(e.target.value) || 0,
                  })
                }
                placeholder="Tồn kho"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={form.shortDescription || ""}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
              placeholder="Tóm tắt ngắn gọn công dụng sản phẩm..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ảnh sản phẩm (URL hoặc upload)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.thumbnailUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, thumbnailUrl: e.target.value })
                }
                placeholder="/uploads/product-spa.png hoặc https://..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />
              <label className="shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                {uploading ? "Đang tải..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {form.thumbnailUrl && (
              <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1.5">
                <img
                  src={uploadService.resolveImageUrl(form.thumbnailUrl)}
                  alt="Xem trước sản phẩm"
                  className="h-24 w-40 rounded object-cover"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 md:col-span-2">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(form.isFeatured)}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#0E98D8]"
                />
                Sản phẩm nổi bật (Featured)
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(form.isActive)}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#0E98D8]"
                />
                Hiển thị trên trang chủ (Active)
              </label>
            </div>

            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-[#0E98D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-60"
            >
              {saving
                ? "Đang lưu..."
                : editingId !== null
                  ? "Cập nhật sản phẩm"
                  : "Thêm sản phẩm"}
            </button>
          </div>
        </form>
      </div>

      {/* Danh sách Sản phẩm */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Danh sách Sản phẩm ({filteredProducts.length})
          </h3>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm tên, SKU, danh mục..."
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-[#0E98D8] focus:outline-none"
            />
            <select
              value={filterCategoryId}
              onChange={(e) => setFilterCategoryId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-[#0E98D8] focus:outline-none"
            >
              <option value="all">Tất cả danh mục</option>
              {categories.map((cat) => {
                const c = cat as { id: number; title?: string; name?: string };
                return (
                  <option key={c.id} value={String(c.id)}>
                    {c.title || c.name || `Danh mục #${c.id}`}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Đang tải dữ liệu...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có sản phẩm nào.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredProducts.map((item) => {
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={
                        item.thumbnailUrl
                          ? uploadService.resolveImageUrl(item.thumbnailUrl)
                          : "/logo-spa.jpg"
                      }
                      alt={item.title || "Sản phẩm"}
                      className="h-16 w-28 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          {formatVnd(item.price)}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {item.title}
                        </span>
                        {item.isFeatured && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                            Nổi bật
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {item.isActive ? "Đang bật" : "Đang ẩn"}
                        </span>
                      </div>
                      {item.shortDescription && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.shortDescription}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-medium text-[#0E98D8]">
                        Danh mục: {item.categoryName || `#${item.categoryId}`} •
                        Kho: {item.stockQuantity}
                        {item.sku ? ` • SKU: ${item.sku}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={updateProductMutation.isPending}
                      onClick={() => handleToggleField(item, "isFeatured")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                      {item.isFeatured ? "Bỏ nổi bật" : "Nổi bật"}
                    </button>
                    <button
                      type="button"
                      disabled={updateProductMutation.isPending}
                      onClick={() => handleToggleField(item, "isActive")}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                      {item.isActive ? "Ẩn" : "Bật"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                    >
                      Sửa
                    </button>

                    {isConfirmingDelete ? (
                      <>
                        <button
                          type="button"
                          disabled={deleteProductMutation.isPending}
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg border border-red-600 bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {deleteProductMutation.isPending
                            ? "Đang xóa..."
                            : "Xác nhận xóa"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={deleteProductMutation.isPending}
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
