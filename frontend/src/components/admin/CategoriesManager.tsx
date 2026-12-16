"use client";

import React, { useMemo, useState } from "react";
import {
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
  categoryService,
} from "@/services/categoryService";
import { uploadService } from "@/services/uploadService";
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "@/hooks/useCategories";

interface CategoryFormState {
  title: string;
  slug: string;
  categoryType: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  metaTitle: string;
  metaDescription: string;
  isActive: boolean;
}

const EMPTY_FORM: CategoryFormState = {
  title: "",
  slug: "",
  categoryType: "product",
  description: "",
  imageUrl: "",
  displayOrder: 1,
  metaTitle: "",
  metaDescription: "",
  isActive: true,
};

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null) {
    const anyErr = err as {
      response?: { data?: { message?: string; title?: string } };
      message?: string;
    };
    return (
      anyErr.response?.data?.message ||
      anyErr.response?.data?.title ||
      anyErr.message ||
      fallback
    );
  }
  return fallback;
}

function toSlug(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CategoriesManager() {
  const { data: rawCategories = [], isLoading: loading } = useCategoriesQuery({
    categoryType: "product",
  });
  const createCategoryMutation = useCreateCategoryMutation();
  const updateCategoryMutation = useUpdateCategoryMutation();
  const deleteCategoryMutation = useDeleteCategoryMutation();

  const categories = rawCategories as unknown as CategoryDto[];

  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const saving =
    createCategoryMutation.isPending || updateCategoryMutation.isPending;

  const filteredCategories = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return [...categories]
      .filter((item) => {
        if (statusFilter === "active" && !item.isActive) return false;
        if (statusFilter === "inactive" && item.isActive) return false;
        if (!q) return true;
        return (
          item.title?.toLowerCase().includes(q) ||
          item.slug?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const orderDiff = (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
        return orderDiff !== 0 ? orderDiff : b.id - a.id;
      });
  }, [categories, keyword, statusFilter]);

  const resetForm = (nextOrder = categories.length + 1) => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setSlugTouched(false);
    setForm({
      ...EMPTY_FORM,
      displayOrder: nextOrder,
    });
  };

  const handleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: editingId === null && !slugTouched ? toSlug(value) : prev.slug,
    }));
  };

  const handleEdit = async (cat: CategoryDto) => {
    setFeedback(null);
    setConfirmDeleteId(null);
    setEditingId(cat.id);
    setSlugTouched(true);

    try {
      const detail = await categoryService.getById(cat.id);
      setForm({
        title: detail.title || "",
        slug: detail.slug || "",
        categoryType: detail.categoryType || "product",
        description: detail.description || "",
        imageUrl: detail.imageUrl || "",
        displayOrder: detail.displayOrder ?? 1,
        metaTitle: detail.metaTitle || "",
        metaDescription: detail.metaDescription || "",
        isActive: Boolean(detail.isActive),
      });
    } catch {
      setForm({
        title: cat.title || "",
        slug: cat.slug || "",
        categoryType: cat.categoryType || "product",
        description: cat.description || "",
        imageUrl: cat.imageUrl || "",
        displayOrder: cat.displayOrder ?? 1,
        metaTitle: cat.metaTitle || "",
        metaDescription: cat.metaDescription || "",
        isActive: Boolean(cat.isActive),
      });
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setUploading(true);
      setFeedback(null);
      const uploaded = await uploadService.uploadImage(file, "general");
      setForm((prev) => ({
        ...prev,
        imageUrl: uploaded.url || uploaded.fullUrl || "",
      }));
      setFeedback({
        type: "success",
        text: "Đã tải ảnh danh mục lên máy chủ.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(err, "Tải ảnh lên thất bại."),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setFeedback({ type: "error", text: "Tên danh mục không được để trống." });
      return;
    }

    const payload: CreateCategoryDto | UpdateCategoryDto = {
      title: trimmedTitle,
      slug: form.slug.trim() || toSlug(trimmedTitle),
      categoryType: "product",
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      displayOrder: Math.max(0, Number(form.displayOrder) || 0),
      metaTitle: form.metaTitle.trim() || null,
      metaDescription: form.metaDescription.trim() || null,
      isActive: Boolean(form.isActive),
    };

    try {
      if (editingId !== null) {
        await updateCategoryMutation.mutateAsync({
          id: editingId,
          payload,
        } as never);
        setFeedback({ type: "success", text: "Cập nhật danh mục thành công." });
        resetForm(categories.length + 1);
      } else {
        await createCategoryMutation.mutateAsync(payload as never);
        setFeedback({ type: "success", text: "Thêm danh mục mới thành công." });
        resetForm(categories.length + 2);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(err, "Lưu danh mục thất bại."),
      });
    }
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    try {
      await deleteCategoryMutation.mutateAsync(id as never);
      if (editingId === id) {
        resetForm(Math.max(1, categories.length));
      } else {
        setConfirmDeleteId(null);
      }
      setFeedback({ type: "success", text: "Đã xóa danh mục." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: getErrorMessage(
          err,
          "Không thể xóa danh mục (có thể đang chứa sản phẩm).",
        ),
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Form Thêm / Sửa Danh mục */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Quản lý Danh mục
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Quản lý danh mục, thứ tự hiển thị và thông tin SEO cho sản phẩm
              Spa.
            </p>
          </div>

          {editingId !== null && (
            <button
              type="button"
              onClick={() => resetForm(categories.length + 1)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              + Thêm danh mục mới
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
              Tên danh mục <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ví dụ: Chăm sóc da chuyên sâu"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Slug (tự tạo nếu để trống)
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: e.target.value }));
              }}
              placeholder="cham-soc-da-chuyen-sau"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Thứ tự hiển thị
            </label>
            <input
              type="number"
              min={0}
              value={form.displayOrder}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  displayOrder: Number(e.target.value) || 0,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ảnh đại diện
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                }
                placeholder="/uploads/... hoặc https://..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />

              <label className="shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                {uploading ? "Đang tải..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleUploadImage}
                  className="hidden"
                />
              </label>

              {form.imageUrl && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, imageUrl: "" }))}
                  className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Xóa ảnh
                </button>
              )}
            </div>

            {form.imageUrl && (
              <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1.5">
                <img
                  src={uploadService.resolveImageUrl(form.imageUrl)}
                  alt="Xem trước ảnh danh mục"
                  className="h-24 w-40 rounded object-cover"
                />
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Mô tả về danh mục..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Meta Title (SEO)
            </label>
            <input
              type="text"
              value={form.metaTitle}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, metaTitle: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Meta Description (SEO)
            </label>
            <input
              type="text"
              value={form.metaDescription}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  metaDescription: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-1 md:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-[#0E98D8]"
              />
              Kích hoạt hiển thị danh mục (Active)
            </label>

            <div className="flex items-center gap-2">
              {editingId !== null && (
                <button
                  type="button"
                  onClick={() => resetForm(categories.length + 1)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
              )}
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-lg bg-[#0E98D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-60"
              >
                {saving
                  ? "Đang lưu..."
                  : editingId !== null
                    ? "Cập nhật danh mục"
                    : "Thêm danh mục"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Danh sách Danh mục */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Danh sách Danh mục ({filteredCategories.length})
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm tên hoặc slug..."
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-[#0E98D8] focus:outline-none"
            />
            {(
              [
                { key: "all", label: "Tất cả" },
                { key: "active", label: "Đang bật" },
                { key: "inactive", label: "Đang tắt" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab.key
                    ? "bg-sky-50 text-[#0E98D8] ring-1 ring-[#0E98D8]"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Đang tải dữ liệu...</p>
        ) : filteredCategories.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có danh mục nào.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredCategories.map((cat) => {
              const isConfirmingDelete = confirmDeleteId === cat.id;

              return (
                <div
                  key={cat.id}
                  className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={
                        cat.imageUrl
                          ? uploadService.resolveImageUrl(cat.imageUrl)
                          : "/logo-spa.jpg"
                      }
                      alt={cat.title || "Danh mục"}
                      className="h-16 w-28 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                          #{cat.displayOrder ?? 0}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {cat.title}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            cat.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {cat.isActive ? "Đang bật" : "Đang ẩn"}
                        </span>
                      </div>
                      {cat.description && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {cat.description}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-medium text-[#0E98D8]">
                        Slug: /{cat.slug} • Loại:{" "}
                        {cat.categoryType || "product"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(cat)}
                      className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                    >
                      Sửa
                    </button>

                    {isConfirmingDelete ? (
                      <>
                        <button
                          type="button"
                          disabled={deleteCategoryMutation.isPending}
                          onClick={() => handleDelete(cat.id)}
                          className="rounded-lg border border-red-600 bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {deleteCategoryMutation.isPending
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
                        disabled={deleteCategoryMutation.isPending}
                        onClick={() => setConfirmDeleteId(cat.id)}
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
