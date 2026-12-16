"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  useCreateServiceItemMutation,
  useDeleteServiceItemMutation,
  useServiceItemsQuery,
  useUpdateServiceItemMutation,
} from "@/hooks/useServiceItems";
import {
  type CreateServiceItemDto,
  type ServiceItemDto,
  type UpdateServiceItemDto,
} from "@/services/serviceItemService";
import { categoryService } from "@/services/categoryService";
import { uploadService } from "@/services/uploadService";

interface CategoryOption {
  id: number;
  title: string;
}

interface ServiceFormState {
  title: string;
  slug: string;
  categoryId: string;
  itemType: "Service" | "Product";
  price: string;
  discountPrice: string;
  durationOrUnit: string;
  imageUrl: string;
  shortDescription: string;
  content: string;
  displayOrder: string;
  isFeatured: boolean;
  isActive: boolean;
}

const EMPTY_FORM: ServiceFormState = {
  title: "",
  slug: "",
  categoryId: "",
  itemType: "Service",
  price: "",
  discountPrice: "",
  durationOrUnit: "60 phút",
  imageUrl: "",
  shortDescription: "",
  content: "",
  displayOrder: "0",
  isFeatured: false,
  isActive: true,
};

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatPrice(value?: number | null): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "Liên hệ";
  if (value <= 0) return "Liên hệ";
  return `${value.toLocaleString("vi-VN")}đ`;
}

function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (!err || typeof err !== "object") return fallback;
  const anyErr = err as {
    response?: {
      data?: {
        message?: string;
        detail?: string;
        errors?: Record<string, string[]> | string[] | null;
      };
    };
    message?: string;
  };
  const data = anyErr.response?.data;
  if (
    data?.errors &&
    typeof data.errors === "object" &&
    !Array.isArray(data.errors)
  ) {
    const firstKey = Object.keys(data.errors)[0];
    const firstMsg = firstKey ? data.errors[firstKey]?.[0] : undefined;
    if (firstMsg) return firstMsg;
  }
  return data?.message || anyErr.message || fallback;
}

export default function ServiceManager() {
  const {
    data: rawServices = [],
    isLoading,
    isError,
    refetch,
  } = useServiceItemsQuery();

  const createMutation = useCreateServiceItemMutation();
  const updateMutation = useUpdateServiceItemMutation();
  const deleteMutation = useDeleteServiceItemMutation();

  const services = useMemo(
    () => (Array.isArray(rawServices) ? rawServices : []),
    [rawServices],
  );

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ServiceItemDto | null>(null);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const loadCategories = async () => {
      try {
        const svc = categoryService as unknown as {
          getAll?: () => Promise<unknown>;
          getList?: () => Promise<unknown>;
        };
        const fetcher = svc.getList || svc.getAll;
        if (!fetcher) return;
        const res = await fetcher();
        const list = Array.isArray(res)
          ? res
          : Array.isArray((res as { data?: unknown })?.data)
            ? (res as { data: unknown[] }).data
            : [];

        const mapped: CategoryOption[] = list
          .map((c) => {
            const item = c as {
              id?: number;
              title?: string;
              name?: string;
            };
            const id = Number(item.id);
            const title = (item.title || item.name || "").trim();
            return Number.isFinite(id) && id > 0 && title
              ? { id, title }
              : null;
          })
          .filter((x): x is CategoryOption => x !== null);

        if (mounted) setCategories(mapped);
      } catch {
        // Bỏ qua nếu endpoint danh mục chưa có hoặc lỗi tạm thời
      }
    };
    void loadCategories();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredServices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return services.filter((item) => {
      if (statusFilter === "active" && !item.isActive) return false;
      if (statusFilter === "inactive" && item.isActive) return false;

      if (!q) return true;
      const title = (item.title || "").toLowerCase();
      const cat = (item.categoryTitle || "").toLowerCase();
      const desc = (item.shortDescription || item.content || "").toLowerCase();
      return title.includes(q) || cat.includes(q) || desc.includes(q);
    });
  }, [services, searchTerm, statusFilter]);

  const metrics = useMemo(() => {
    const total = services.length;
    const activeCount = services.filter((s) => Boolean(s.isActive)).length;
    const inactiveCount = total - activeCount;
    return { total, activeCount, inactiveCount };
  }, [services]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0] ? String(categories[0].id) : "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ServiceItemDto) => {
    setEditingItem(item);
    setForm({
      title: item.title || "",
      slug: item.slug || toSlug(item.title || ""),
      categoryId: item.categoryId ? String(item.categoryId) : "",
      itemType: item.itemType === "Product" ? "Product" : "Service",
      price:
        typeof item.price === "number" && Number.isFinite(item.price)
          ? String(item.price)
          : "",
      discountPrice:
        typeof item.discountPrice === "number" &&
        Number.isFinite(item.discountPrice)
          ? String(item.discountPrice)
          : "",
      durationOrUnit: item.durationOrUnit || "",
      imageUrl: item.imageUrl || "",
      shortDescription: item.shortDescription || "",
      content: item.content || "",
      displayOrder:
        typeof item.displayOrder === "number" &&
        Number.isFinite(item.displayOrder)
          ? String(item.displayOrder)
          : "0",
      isFeatured: Boolean(item.isFeatured),
      isActive: Boolean(item.isActive),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingItem(null);
    setFormError(null);
  };

  const handleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug:
        !editingItem && (!prev.slug || prev.slug === toSlug(prev.title))
          ? toSlug(value)
          : prev.slug,
    }));
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadingImage(true);

    try {
      const uploaded = await uploadService.uploadImage(file, "general");
      const imagePath = (uploaded.url || uploaded.fullUrl || "").trim();
      if (!imagePath) {
        setFormError(
          "Tải ảnh thành công nhưng phản hồi không có đường dẫn ảnh.",
        );
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: imagePath }));
    } catch (err) {
      setFormError(
        extractApiErrorMessage(
          err,
          "Tải ảnh thất bại. Vui lòng thử lại hoặc nhập URL ảnh.",
        ),
      );
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setFeedback(null);

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setFormError("Vui lòng nhập tên dịch vụ.");
      return;
    }

    const parsedCategoryId = Number(form.categoryId.trim());
    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      setFormError("Vui lòng chọn hoặc nhập CategoryId hợp lệ (> 0).");
      return;
    }

    const parsedPrice =
      form.price.trim() === "" ? null : Number(form.price.trim());
    if (
      parsedPrice !== null &&
      (!Number.isFinite(parsedPrice) || parsedPrice < 0)
    ) {
      setFormError("Giá gốc không hợp lệ.");
      return;
    }

    const parsedDiscount =
      form.discountPrice.trim() === ""
        ? null
        : Number(form.discountPrice.trim());
    if (
      parsedDiscount !== null &&
      (!Number.isFinite(parsedDiscount) || parsedDiscount < 0)
    ) {
      setFormError("Giá khuyến mãi không hợp lệ.");
      return;
    }

    const parsedDisplayOrder = Number(form.displayOrder.trim() || "0");
    const safeDisplayOrder = Number.isFinite(parsedDisplayOrder)
      ? Math.trunc(parsedDisplayOrder)
      : 0;

    const trimmedShortDesc = form.shortDescription.trim();
    const trimmedContent =
      form.content.trim() || trimmedShortDesc || trimmedTitle;

    const payload: CreateServiceItemDto & UpdateServiceItemDto = {
      categoryId: parsedCategoryId,
      title: trimmedTitle,
      slug: form.slug.trim() || toSlug(trimmedTitle),
      itemType: form.itemType,
      shortDescription: trimmedShortDesc || null,
      content: trimmedContent,
      imageUrl: form.imageUrl.trim() || null,
      price: parsedPrice,
      discountPrice: parsedDiscount,
      durationOrUnit: form.durationOrUnit.trim() || null,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
      displayOrder: safeDisplayOrder,
    };

    try {
      if (editingItem) {
        await updateMutation.mutateAsync({
          id: editingItem.id,
          payload,
        });
        setFeedback(`Đã cập nhật dịch vụ "${trimmedTitle}".`);
      } else {
        await createMutation.mutateAsync(payload);
        setFeedback(`Đã thêm dịch vụ mới "${trimmedTitle}".`);
      }
      closeModal();
    } catch (err) {
      setFormError(
        extractApiErrorMessage(
          err,
          "Không thể lưu dịch vụ. Kiểm tra CategoryId có tồn tại ở bảng Categories và các trường bắt buộc.",
        ),
      );
    }
  };

  const handleToggleActive = async (item: ServiceItemDto) => {
    setFeedback(null);
    const nextActive = !item.isActive;
    try {
      await updateMutation.mutateAsync({
        id: item.id,
        payload: {
          categoryId: item.categoryId,
          title: item.title,
          slug: item.slug,
          itemType: item.itemType || "Service",
          shortDescription: item.shortDescription ?? null,
          content: item.content || item.title,
          imageUrl: item.imageUrl ?? null,
          price: item.price ?? null,
          discountPrice: item.discountPrice ?? null,
          durationOrUnit: item.durationOrUnit ?? null,
          isFeatured: Boolean(item.isFeatured),
          isActive: nextActive,
          displayOrder: item.displayOrder ?? 0,
        },
      });
      setFeedback(
        `Đã ${nextActive ? "kích hoạt" : "tạm ẩn"} dịch vụ "${item.title}".`,
      );
    } catch (err) {
      setFeedback(
        extractApiErrorMessage(err, "Cập nhật trạng thái dịch vụ thất bại."),
      );
    }
  };

  const handleDelete = async (item: ServiceItemDto) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa dịch vụ "${item.title}" không?`,
    );
    if (!confirmed) return;

    setFeedback(null);
    try {
      await deleteMutation.mutateAsync(item.id);
      setFeedback(`Đã xóa dịch vụ "${item.title}".`);
    } catch (err) {
      setFeedback(extractApiErrorMessage(err, "Xóa dịch vụ thất bại."));
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Quản lý dịch vụ Spa
          </h2>
          <p className="text-sm text-slate-500">
            Quản lý danh mục liệu trình, massage, chăm sóc da và trạng thái hiển
            thị dịch vụ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isLoading}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            {isLoading ? "Đang tải..." : "Làm mới"}
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="cursor-pointer rounded-lg bg-[#0E98D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0c82b9]"
          >
            + Thêm dịch vụ
          </button>
        </div>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 sm:text-sm">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Thẻ tổng quan nhanh */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Tổng số dịch vụ
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {isLoading ? "..." : metrics.total}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Đang hiển thị / phục vụ
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-900">
            {isLoading ? "..." : metrics.activeCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Đang tạm ẩn
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
            {isLoading ? "..." : metrics.inactiveCount}
          </p>
        </div>
      </div>

      {/* Bộ lọc & tìm kiếm */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm theo tên dịch vụ, danh mục hoặc mô tả..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none sm:max-w-md"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              statusFilter === "all"
                ? "bg-[#0E98D8] text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả ({metrics.total})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("active")}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              statusFilter === "active"
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Đang bật ({metrics.activeCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("inactive")}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              statusFilter === "inactive"
                ? "bg-slate-700 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tạm ẩn ({metrics.inactiveCount})
          </button>
        </div>
      </div>

      {/* Danh sách dịch vụ */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Danh sách dịch vụ Spa ({filteredServices.length})
            </h3>
            <p className="text-xs text-slate-500">
              Quản lý trực tiếp các gói liệu trình, giá tham khảo và thời lượng
            </p>
          </div>
        </div>

        {/* Mobile View */}
        <div className="p-3 md:hidden">
          {isLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Đang tải danh sách dịch vụ Spa...
            </div>
          ) : isError ? (
            <div className="space-y-3 py-8 text-center">
              <p className="text-sm font-medium text-rose-600">
                Không thể tải danh sách dịch vụ từ máy chủ.
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="cursor-pointer rounded-lg bg-[#0E98D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0c82b9]"
              >
                Thử tải lại
              </button>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="space-y-3 py-8 text-center">
              <p className="text-sm text-slate-500">
                {services.length === 0
                  ? "Chưa có dịch vụ nào. Bấm “+ Thêm dịch vụ” để tạo liệu trình đầu tiên."
                  : "Không tìm thấy dịch vụ phù hợp với bộ lọc hiện tại."}
              </p>
              {services.length === 0 && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="cursor-pointer rounded-lg bg-[#0E98D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0c82b9]"
                >
                  + Thêm dịch vụ đầu tiên
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredServices.map((item) => {
                const resolvedSrc = uploadService.resolveImageUrl(
                  item.imageUrl,
                );
                const desc = item.shortDescription || item.content || "";

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex items-start gap-3">
                      {resolvedSrc ? (
                        <img
                          src={resolvedSrc}
                          alt={item.title}
                          className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700">
                          SPA
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-slate-900">
                            {item.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => void handleToggleActive(item)}
                            disabled={updateMutation.isPending}
                            className={`shrink-0 cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                              item.isActive
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {item.isActive ? "Đang bật" : "Tạm ẩn"}
                          </button>
                        </div>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.categoryTitle || `Danh mục #${item.categoryId}`}
                          {item.durationOrUnit
                            ? ` • ${item.durationOrUnit}`
                            : ""}
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#0E98D8]">
                          {formatPrice(item.discountPrice ?? item.price)}
                        </p>

                        {desc && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {desc}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-2.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0E98D8] hover:text-[#0E98D8]"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        disabled={deleteMutation.isPending}
                        onClick={() => void handleDelete(item)}
                        className="cursor-pointer rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Dịch vụ / Liệu trình</th>
                <th className="px-4 py-3">Danh mục</th>
                <th className="px-4 py-3">Thời lượng / ĐVT</th>
                <th className="px-4 py-3">Giá tham khảo</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Đang tải danh sách dịch vụ Spa...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-rose-600"
                  >
                    Không thể tải danh sách dịch vụ từ máy chủ.
                  </td>
                </tr>
              ) : filteredServices.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    {services.length === 0
                      ? "Chưa có dịch vụ nào. Bấm “+ Thêm dịch vụ” để tạo liệu trình đầu tiên."
                      : "Không tìm thấy dịch vụ phù hợp với bộ lọc hiện tại."}
                  </td>
                </tr>
              ) : (
                filteredServices.map((item) => {
                  const resolvedSrc = uploadService.resolveImageUrl(
                    item.imageUrl,
                  );
                  const desc = item.shortDescription || item.content || "";

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {resolvedSrc ? (
                            <img
                              src={resolvedSrc}
                              alt={item.title}
                              className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700">
                              SPA
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {item.title}
                            </p>
                            {desc && (
                              <p className="line-clamp-1 text-xs text-slate-500">
                                {desc}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                        <span className="rounded-md bg-slate-100 px-2.5 py-1">
                          {item.categoryTitle || `Danh mục #${item.categoryId}`}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {item.durationOrUnit || "—"}
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {formatPrice(item.discountPrice ?? item.price)}
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(item)}
                          disabled={updateMutation.isPending}
                          className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                            item.isActive
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {item.isActive ? "Đang bật" : "Tạm ẩn"}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0E98D8] hover:text-[#0E98D8]"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            disabled={deleteMutation.isPending}
                            onClick={() => void handleDelete(item)}
                            className="cursor-pointer rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Thêm / Sửa dịch vụ */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-2xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <h3 className="text-lg font-bold text-slate-900">
                {editingItem ? "Chỉnh sửa dịch vụ Spa" : "Thêm dịch vụ Spa mới"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100"
              >
                Đóng
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tên dịch vụ / liệu trình *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Ví dụ: Giãn Cơ Tại Spa"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Danh mục (CategoryId) *
                  </label>
                  {categories.length > 0 ? (
                    <select
                      required
                      value={form.categoryId}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          categoryId: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {categories.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                          {c.title} (#{c.id})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      min={1}
                      step={1}
                      required
                      value={form.categoryId}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          categoryId: e.target.value,
                        }))
                      }
                      placeholder="Nhập ID danh mục (vd: 1)"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Slug (đường dẫn)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="gian-co-tai-spa"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Giá gốc (VNĐ)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    placeholder="Để trống nếu báo giá theo gói"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Thời lượng / Đơn vị tính
                  </label>
                  <input
                    type="text"
                    value={form.durationOrUnit}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        durationOrUnit: e.target.value,
                      }))
                    }
                    placeholder="60 phút / Liệu trình 5 buổi"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-700">
                      Ảnh đại diện dịch vụ (URL)
                    </label>
                    <label className="cursor-pointer text-xs font-semibold text-[#0E98D8] hover:underline">
                      {uploadingImage ? "Đang tải ảnh..." : "Chọn file ảnh"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleUploadFile(e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    placeholder="/uploads/general/... hoặc https://..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                  />
                  {form.imageUrl.trim() && (
                    <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <img
                        src={uploadService.resolveImageUrl(form.imageUrl)}
                        alt="Xem trước ảnh dịch vụ"
                        className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                      />
                      <p className="min-w-0 flex-1 break-all font-mono text-[11px] text-slate-600">
                        {uploadService.resolveImageUrl(form.imageUrl)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Mô tả ngắn
                  </label>
                  <input
                    type="text"
                    value={form.shortDescription}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        shortDescription: e.target.value,
                      }))
                    }
                    placeholder="Tóm tắt lợi ích chính của liệu trình..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Chi tiết quy trình / công dụng
                  </label>
                  <textarea
                    rows={3}
                    value={form.content}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, content: e.target.value }))
                    }
                    placeholder="Mô tả quy trình trị liệu, đối tượng phù hợp..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-wrap items-center gap-5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-[#0E98D8] focus:ring-[#0E98D8]"
                    />
                    <span>Hiển thị / kích hoạt dịch vụ</span>
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          isFeatured: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-[#0E98D8] focus:ring-[#0E98D8]"
                    />
                    <span>Ghim nổi bật ở Trang chủ</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSaving || uploadingImage}
                  className="cursor-pointer rounded-lg bg-[#0E98D8] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0c82b9] disabled:opacity-60"
                >
                  {isSaving
                    ? "Đang lưu..."
                    : editingItem
                      ? "Lưu thay đổi"
                      : "Tạo dịch vụ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
