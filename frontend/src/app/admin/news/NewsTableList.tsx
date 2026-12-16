"use client";

import AdminPagination from "@/components/admin/AdminPagination";
import { NewsDto } from "@/services/newsService";
import { uploadService } from "@/services/uploadService";

interface NewsTableListProps {
  loading: boolean;
  items: NewsDto[];
  totalItems: number;
  page: number;
  pageSize: number;
  deleting: boolean;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextSize: number) => void;
  onEdit: (item: NewsDto) => void;
  onDelete: (item: NewsDto) => void;
}

export default function NewsTableList({
  loading,
  items,
  totalItems,
  page,
  pageSize,
  deleting,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
}: NewsTableListProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
      {/* Mobile Card View (< md) */}
      <div className="p-3 md:hidden">
        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Đang tải dữ liệu...
          </div>
        ) : items.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Không có bài viết nào phù hợp bộ lọc.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex items-start gap-3">
                  {item.imageUrl ? (
                    <img
                      src={uploadService.resolveImageUrl(item.imageUrl)}
                      alt={item.title}
                      className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] text-slate-400">
                      No img
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-slate-900">
                        {item.title}
                      </h4>
                      {item.isActive !== false ? (
                        <span className="inline-flex shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Hiển thị
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                          Đang ẩn
                        </span>
                      )}
                    </div>

                    {item.summary && (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {item.summary}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => onDelete(item)}
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Table View (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Ảnh</th>
              <th className="px-4 py-3">Tiêu đề bài viết</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Không có bài viết nào phù hợp bộ lọc.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    {item.imageUrl ? (
                      <img
                        src={uploadService.resolveImageUrl(item.imageUrl)}
                        alt={item.title}
                        className="h-11 w-16 rounded-md border border-slate-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-16 items-center justify-center rounded-md bg-slate-100 text-[11px] text-slate-400">
                        No img
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">
                      {item.title}
                    </div>
                    {item.summary && (
                      <div className="line-clamp-1 max-w-md text-xs text-slate-500">
                        {item.summary}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {item.slug || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {item.isActive !== false ? (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        Hiển thị
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        Đang ẩn
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => onDelete(item)}
                        className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminPagination
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
