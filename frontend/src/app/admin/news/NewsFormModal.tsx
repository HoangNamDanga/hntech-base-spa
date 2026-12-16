"use client";

import React, { useEffect, useState } from "react";
import { NewsDto } from "@/services/newsService";
import { uploadService } from "@/services/uploadService";
import {
  EMPTY_FORM,
  NewsFormState,
  extractUploadedUrl,
  toSlug,
} from "@/lib/newsHelpers";
import RichTextEditor from "./RichTextEditor";

interface NewsFormModalProps {
  open: boolean;
  editingItem: NewsDto | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (form: NewsFormState) => Promise<void>;
  onError: (msg: string) => void;
}

export default function NewsFormModal({
  open,
  editingItem,
  saving,
  onClose,
  onSubmit,
  onError,
}: NewsFormModalProps) {
  const [form, setForm] = useState<NewsFormState>(EMPTY_FORM);
  const [previewSrc, setPreviewSrc] = useState<string>("");
  const [previewError, setPreviewError] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      const initialUrl = editingItem.imageUrl || "";
      setForm({
        title: editingItem.title || "",
        slug: editingItem.slug || toSlug(editingItem.title || ""),
        summary: editingItem.summary || "",
        content: editingItem.content || "",
        imageUrl: initialUrl,
        isActive: editingItem.isActive !== false,
      });
      setPreviewSrc(initialUrl ? uploadService.resolveImageUrl(initialUrl) : "");
    } else {
      setForm(EMPTY_FORM);
      setPreviewSrc("");
    }
    setPreviewError(false);
  }, [open, editingItem]);

  useEffect(() => {
    return () => {
      if (previewSrc.startsWith("blob:")) {
        URL.revokeObjectURL(previewSrc);
      }
    };
  }, [previewSrc]);

  if (!open) return null;

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localBlobUrl = URL.createObjectURL(file);
    setPreviewSrc(localBlobUrl);
    setPreviewError(false);
    setUploading(true);

    try {
      const res = await uploadService.uploadImage(file);
      const uploadedUrl = extractUploadedUrl(res);
      if (!uploadedUrl) throw new Error("Missing image url");

      setForm((prev) => ({ ...prev, imageUrl: uploadedUrl }));
      setPreviewSrc(uploadService.resolveImageUrl(uploadedUrl));
    } catch {
      onError("Tải ảnh từ máy tính lên thất bại, vui lòng thử lại.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleInsertEditorImageFile = async (file: File): Promise<string> => {
    const res = await uploadService.uploadImage(file);
    const uploadedUrl = extractUploadedUrl(res);
    if (!uploadedUrl) throw new Error("Missing image url");
    return uploadedUrl;
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.title.trim()) {
      onError("Vui lòng nhập tiêu đề bài viết.");
      return;
    }
    await onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {editingItem ? "Cập nhật bài viết" : "Thêm bài viết mới"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-semibold text-slate-400 hover:text-slate-700"
          >
            Đóng
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tiêu đề bài viết *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: nextTitle,
                    slug: !editingItem
                      ? toSlug(nextTitle)
                      : prev.slug || toSlug(nextTitle),
                  }));
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Slug (URL)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: e.target.value }))
                }
                placeholder="tu-dong-tao-tu-tieu-de"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tóm tắt (Summary)
            </label>
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, summary: e.target.value }))
              }
              placeholder="Đoạn tóm tắt ngắn về ưu đãi, liệu trình hoặc bài chia sẻ chăm sóc da..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nội dung bài viết
            </label>
            <RichTextEditor
              key={editingItem ? `edit-${editingItem.id}` : "create-new"}
              value={form.content}
              onChange={(html) => setForm((prev) => ({ ...prev, content: html }))}
              onUploadImageFile={handleInsertEditorImageFile}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <label className="block text-xs font-semibold text-slate-700">
              Tải ảnh đại diện từ máy tính
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadImage}
                className="text-xs text-slate-600"
              />
              {uploading && (
                <span className="text-xs font-medium text-[#0E98D8]">
                  Đang tải ảnh lên...
                </span>
              )}
              {previewSrc && (
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, imageUrl: "" }));
                    setPreviewSrc("");
                    setPreviewError(false);
                  }}
                  className="rounded-md border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-100"
                >
                  Xóa ảnh
                </button>
              )}
            </div>

            {previewSrc && !previewError && (
              <div className="pt-2">
                <p className="mb-1 text-[11px] font-medium text-slate-500">
                  Xem trước ảnh:
                </p>
                <img
                  src={previewSrc}
                  alt="Xem trước ảnh bài viết"
                  onError={() => setPreviewError(true)}
                  className="h-28 w-44 rounded-lg border border-slate-200 bg-white object-cover"
                />
              </div>
            )}

            {previewError && (
              <p className="text-xs text-amber-600">
                Không thể hiển thị ảnh xem trước từ đường dẫn hiện tại.
              </p>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, isActive: e.target.checked }))
              }
              className="rounded border-slate-300"
            />
            Hiển thị bài viết
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-[#0E98D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-60"
            >
              {saving ? "Đang lưu..." : "Lưu lại"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
