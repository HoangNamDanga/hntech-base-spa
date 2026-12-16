"use client";

import React, { useMemo, useState } from "react";
import { BannerDto, CreateBannerDto } from "@/services/bannerService";
import { uploadService } from "@/services/uploadService";
import {
  useBannersQuery,
  useCreateBannerMutation,
  useDeleteBannerMutation,
  useUpdateBannerMutation,
} from "@/hooks/useBanners";

const QUICK_SPA_LINKS = [
  { label: "Dịch vụ Spa (#services)", url: "#services" },
  { label: "Trang dịch vụ (/dich-vu)", url: "/dich-vu" },
  { label: "Đặt lịch tư vấn (#contact)", url: "#contact" },
  { label: "Tin tức & Ưu đãi (#news)", url: "#news" },
];

const EMPTY_FORM: CreateBannerDto = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "#services",
  sortOrder: 1,
  isActive: true,
};

export default function BannersManager() {
  const { data: banners = [], isLoading: loading } = useBannersQuery();
  const createBannerMutation = useCreateBannerMutation();
  const updateBannerMutation = useUpdateBannerMutation();
  const deleteBannerMutation = useDeleteBannerMutation();

  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<CreateBannerDto>(EMPTY_FORM);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const sortedBanners = useMemo(() => {
    return [...banners].sort((a, b) => {
      const orderDiff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
      return orderDiff !== 0 ? orderDiff : b.id - a.id;
    });
  }, [banners]);

  const saving =
    createBannerMutation.isPending || updateBannerMutation.isPending;

  const resetForm = (nextCount = banners.length) => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: nextCount + 1,
    });
  };

  const handleEdit = (item: BannerDto) => {
    setFeedback(null);
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      subtitle: item.subtitle || "",
      imageUrl: item.imageUrl || "",
      linkUrl: item.linkUrl || "",
      sortOrder: item.sortOrder ?? 1,
      isActive: item.isActive ?? true,
    });
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    try {
      await deleteBannerMutation.mutateAsync(id);
      if (editingId === id) {
        resetForm(Math.max(0, banners.length - 1));
      } else {
        setConfirmDeleteId(null);
      }
      setFeedback({ type: "success", text: "Đã xóa banner." });
    } catch {
      setFeedback({ type: "error", text: "Xóa banner thất bại." });
    }
  };

  const handleToggleActive = async (item: BannerDto) => {
    setFeedback(null);
    try {
      await updateBannerMutation.mutateAsync({
        id: item.id,
        payload: {
          title: item.title || "",
          subtitle: item.subtitle || "",
          imageUrl: item.imageUrl,
          linkUrl: item.linkUrl || "",
          sortOrder: item.sortOrder ?? 1,
          isActive: !item.isActive,
        },
      });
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
          setForm((prev) => ({ ...prev, imageUrl: url }));
          setFeedback({ type: "success", text: "Tải ảnh banner thành công." });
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

    if (!form.imageUrl.trim()) {
      setFeedback({
        type: "error",
        text: "Vui lòng nhập hoặc chọn ảnh cho banner.",
      });
      return;
    }

    const payload: CreateBannerDto = {
      title: form.title?.trim() || "",
      subtitle: form.subtitle?.trim() || "",
      imageUrl: form.imageUrl.trim(),
      linkUrl: form.linkUrl?.trim() || "",
      sortOrder: Number(form.sortOrder) || 1,
      isActive: Boolean(form.isActive),
    };

    try {
      if (editingId !== null) {
        await updateBannerMutation.mutateAsync({ id: editingId, payload });
        setFeedback({ type: "success", text: "Cập nhật banner thành công." });
        resetForm(banners.length);
      } else {
        await createBannerMutation.mutateAsync(payload);
        setFeedback({ type: "success", text: "Thêm banner mới thành công." });
        resetForm(banners.length + 1);
      }
    } catch {
      setFeedback({ type: "error", text: "Lưu banner thất bại." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Quản lý Banner Spa
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Cấu hình slide banner trang chủ và gắn liên kết tới liệu trình,
              dịch vụ hoặc trang đặt lịch.
            </p>
          </div>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => resetForm(banners.length)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              + Thêm banner mới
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
              Tiêu đề banner
            </label>
            <input
              type="text"
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ví dụ: Liệu trình chăm sóc & phục hồi da chuyên sâu"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Thứ tự hiển thị (Sort Order)
            </label>
            <input
              type="number"
              min={1}
              value={form.sortOrder ?? 1}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) || 1 })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={form.subtitle || ""}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="Ưu đãi liệu trình thư giãn, dưỡng da và đặt lịch tư vấn miễn phí..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Link đích khi bấm banner (Link URL)
            </label>
            <input
              type="text"
              value={form.linkUrl || ""}
              onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
              placeholder="#services hoặc /dich-vu"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_SPA_LINKS.map((q) => (
                <button
                  key={q.url}
                  type="button"
                  onClick={() => setForm({ ...form, linkUrl: q.url })}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#0E98D8] hover:text-[#0E98D8]"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Ảnh banner (URL hoặc upload) *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="/uploads/banner-spa.png hoặc https://..."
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

            {form.imageUrl && (
              <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1.5">
                <img
                  src={uploadService.resolveImageUrl(form.imageUrl)}
                  alt="Xem trước banner"
                  className="h-24 w-full rounded object-cover"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-1 md:col-span-2">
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

            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-[#0E98D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-60"
            >
              {saving
                ? "Đang lưu..."
                : editingId !== null
                  ? "Cập nhật banner"
                  : "Thêm banner"}
            </button>
          </div>
        </form>
      </div>

      {/* Danh sách Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-base font-bold text-slate-900">
          Danh sách Banner ({sortedBanners.length})
        </h3>

        {loading ? (
          <p className="text-sm text-slate-500">Đang tải dữ liệu...</p>
        ) : sortedBanners.length === 0 ? (
          <p className="text-sm text-slate-500">Chưa có banner nào.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {sortedBanners.map((item) => {
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={uploadService.resolveImageUrl(item.imageUrl)}
                      alt={item.title || "Banner"}
                      className="h-16 w-28 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                          #{item.sortOrder ?? 1}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {item.title || "(Không tiêu đề)"}
                        </span>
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
                      {item.subtitle && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.subtitle}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-medium text-[#0E98D8]">
                        Link đích: {item.linkUrl || "(Chưa gắn link)"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={updateBannerMutation.isPending}
                      onClick={() => handleToggleActive(item)}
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
                          disabled={deleteBannerMutation.isPending}
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg border border-red-600 bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {deleteBannerMutation.isPending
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
                        disabled={deleteBannerMutation.isPending}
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
