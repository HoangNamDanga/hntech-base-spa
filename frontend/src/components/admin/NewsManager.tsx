"use client";

import { useEffect, useMemo, useState } from "react";
import { NewsDto } from "@/services/newsService";
import {
  useCreateNewsMutation,
  useDeleteNewsMutation,
  useNewsQuery,
  useUpdateNewsMutation,
} from "@/hooks/useNews";
import {
  NewsFormState,
  StatusFilter,
  stripHtml,
  toSlug,
} from "@/lib/newsHelpers";
import NewsTableList from "@/app/admin/news/NewsTableList";
import NewsFormModal from "@/app/admin/news/NewsFormModal";

export default function NewsManager() {
  const { data: newsList = [], isLoading: loading } = useNewsQuery();
  const createNewsMutation = useCreateNewsMutation();
  const updateNewsMutation = useUpdateNewsMutation();
  const deleteNewsMutation = useDeleteNewsMutation();

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsDto | null>(null);

  const saving = createNewsMutation.isPending || updateNewsMutation.isPending;

  const filteredNews = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return newsList.filter((item) => {
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "active"
            ? item.isActive !== false
            : item.isActive === false;

      if (!matchesStatus) return false;
      if (!keyword) return true;

      const titleMatch = item.title?.toLowerCase().includes(keyword);
      const summaryMatch = item.summary?.toLowerCase().includes(keyword);
      const contentMatch = stripHtml(item.content || "")
        .toLowerCase()
        .includes(keyword);
      return Boolean(titleMatch || summaryMatch || contentMatch);
    });
  }, [newsList, search, statusFilter]);

  const paginatedNews = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredNews.slice(start, start + pageSize);
  }, [filteredNews, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, pageSize]);

  const handleSubmit = async (form: NewsFormState) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const finalSlug = (form.slug.trim() || toSlug(form.title)).trim();
    const hasImageTag = /<img\b/i.test(form.content || "");
    const normalizedContent =
      stripHtml(form.content) || hasImageTag ? form.content : undefined;

    const payload = {
      title: form.title.trim(),
      slug: finalSlug,
      summary: form.summary.trim() || undefined,
      content: normalizedContent,
      imageUrl: form.imageUrl.trim() || undefined,
      isActive: form.isActive,
    };

    try {
      if (editingItem) {
        await updateNewsMutation.mutateAsync({ id: editingItem.id, payload });
        setSuccessMsg("Đã cập nhật bài viết.");
      } else {
        await createNewsMutation.mutateAsync(payload);
        setSuccessMsg("Đã thêm bài viết mới.");
      }
      setModalOpen(false);
    } catch {
      setErrorMsg("Lưu bài viết thất bại, vui lòng kiểm tra lại dữ liệu.");
    }
  };

  const handleDelete = async (item: NewsDto) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa bài viết "${item.title}"?`,
    );
    if (!confirmed) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteNewsMutation.mutateAsync(item.id);
      setSuccessMsg("Đã xóa bài viết.");
    } catch {
      setErrorMsg("Xóa bài viết thất bại.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Quản lý Tin tức &amp; Ưu đãi Spa
          </h2>
          <p className="text-sm text-slate-500">
            Thêm, chỉnh sửa, lọc và phân trang danh sách bài viết, chương trình
            ưu đãi và kiến thức chăm sóc da
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="inline-flex w-fit items-center rounded-lg bg-[#0E98D8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0c82b9]"
        >
          + Thêm bài viết
        </button>
      </div>

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tiêu đề, tóm tắt, nội dung..."
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none sm:col-span-2"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="active">Đang hiển thị</option>
          <option value="inactive">Đang ẩn</option>
        </select>
      </div>

      <NewsTableList
        loading={loading}
        items={paginatedNews}
        totalItems={filteredNews.length}
        page={page}
        pageSize={pageSize}
        deleting={deleteNewsMutation.isPending}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onEdit={(item) => {
          setEditingItem(item);
          setModalOpen(true);
        }}
        onDelete={handleDelete}
      />

      <NewsFormModal
        open={modalOpen}
        editingItem={editingItem}
        saving={saving}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        onError={setErrorMsg}
      />
    </div>
  );
}
