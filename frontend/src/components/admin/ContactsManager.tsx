"use client";

import { useEffect, useMemo, useState } from "react";
import AdminPagination from "@/components/admin/AdminPagination";
import { ContactRequestDto } from "@/services/contactRequestService";
import {
  useContactRequestsQuery,
  useDeleteContactRequestMutation,
  useUpdateContactRequestMutation,
} from "@/hooks/useContactRequests";

type StatusFilter = "all" | "pending" | "processed";

type ContactItem = ContactRequestDto & {
  submittedAt?: string | null;
  createdAt?: string | null;
  trafficSource?: string | null;
  utmCampaign?: string | null;
};

function getSubmittedTime(item: ContactItem): string | undefined {
  return item.submittedAt || item.createdAt || undefined;
}

function formatDateTime(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function getSourceBadgeClass(source?: string | null): string {
  const normalized = (source || "Website").toLowerCase();
  if (normalized.includes("google")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (normalized.includes("facebook") || normalized === "fb") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  if (normalized.includes("landing")) {
    return "bg-purple-50 text-purple-700 border-purple-200";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export default function ContactsManager() {
  const {
    data: rawContacts = [],
    isLoading: loading,
    isFetching,
    isError,
    refetch,
  } = useContactRequestsQuery();
  const updateContactMutation = useUpdateContactRequestMutation();
  const deleteContactMutation = useDeleteContactRequestMutation();

  const contacts = useMemo(
    () => (Array.isArray(rawContacts) ? (rawContacts as ContactItem[]) : []),
    [rawContacts],
  );

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Bộ lọc & phân trang
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal xem chi tiết / cập nhật trạng thái
  const [selectedItem, setSelectedItem] = useState<ContactItem | null>(null);
  const [detailProcessed, setDetailProcessed] = useState(false);
  const [detailSubject, setDetailSubject] = useState("");
  const [detailMessage, setDetailMessage] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);

  const availableSources = useMemo(() => {
    const set = new Set<string>([
      "Website",
      "Landing Page",
      "Google Ads",
      "Facebook Ads",
    ]);
    contacts.forEach((c) => {
      if (c.trafficSource?.trim()) {
        set.add(c.trafficSource.trim());
      }
    });
    return Array.from(set);
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return contacts.filter((item) => {
      const processed = Boolean(item.isProcessed);
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "processed"
            ? processed
            : !processed;

      if (!matchesStatus) return false;

      const itemSource = (item.trafficSource || "Website").trim();
      if (sourceFilter !== "all" && itemSource !== sourceFilter) {
        return false;
      }

      if (!keyword) return true;

      const nameMatch = (item.fullName || "").toLowerCase().includes(keyword);
      const phoneMatch = (item.phone || "").toLowerCase().includes(keyword);
      const emailMatch = (item.email || "").toLowerCase().includes(keyword);
      const subjectMatch = (item.subject || "").toLowerCase().includes(keyword);
      const messageMatch = (item.message || "").toLowerCase().includes(keyword);
      const sourceMatch = itemSource.toLowerCase().includes(keyword);
      const campaignMatch = (item.utmCampaign || "")
        .toLowerCase()
        .includes(keyword);

      return Boolean(
        nameMatch ||
        phoneMatch ||
        emailMatch ||
        subjectMatch ||
        messageMatch ||
        sourceMatch ||
        campaignMatch,
      );
    });
  }, [contacts, search, statusFilter, sourceFilter]);

  const paginatedContacts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredContacts.slice(start, start + pageSize);
  }, [filteredContacts, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, sourceFilter, pageSize]);

  const pendingCount = useMemo(
    () => contacts.filter((c) => !c.isProcessed).length,
    [contacts],
  );

  const openDetailModal = (item: ContactItem) => {
    setSelectedItem(item);
    setDetailProcessed(Boolean(item.isProcessed));
    setDetailSubject(item.subject || "");
    setDetailMessage(item.message || "");
  };

  const handleRefresh = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    await refetch();
  };

  const handleToggleProcessed = async (item: ContactItem) => {
    const nextProcessed = !item.isProcessed;
    setSavingId(item.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await updateContactMutation.mutateAsync({
        id: item.id,
        payload: {
          fullName: item.fullName,
          phone: item.phone ?? undefined,
          email: item.email ?? undefined,
          subject: item.subject ?? undefined,
          message: item.message ?? undefined,
          isProcessed: nextProcessed,
        },
      });
      setSuccessMsg(
        nextProcessed
          ? `Đã đánh dấu "${item.fullName}" là đã xử lý.`
          : `Đã chuyển "${item.fullName}" về chờ xử lý.`,
      );
    } catch {
      setErrorMsg("Cập nhật trạng thái liên hệ thất bại.");
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveDetail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedItem) return;

    setSavingId(selectedItem.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await updateContactMutation.mutateAsync({
        id: selectedItem.id,
        payload: {
          fullName: selectedItem.fullName,
          phone: selectedItem.phone ?? undefined,
          email: selectedItem.email ?? undefined,
          subject: detailSubject.trim() || undefined,
          message: detailMessage.trim() || "",
          isProcessed: detailProcessed,
        },
      });
      setSuccessMsg("Đã cập nhật thông tin xử lý liên hệ.");
      setSelectedItem(null);
    } catch {
      setErrorMsg("Lưu cập nhật liên hệ thất bại.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (item: ContactItem) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa yêu cầu tư vấn của "${item.fullName}"?`,
    );
    if (!confirmed) return;

    setSavingId(item.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await deleteContactMutation.mutateAsync(item.id);
      if (selectedItem?.id === item.id) {
        setSelectedItem(null);
      }
      setSuccessMsg("Đã xóa yêu cầu liên hệ.");
    } catch {
      setErrorMsg("Xóa yêu cầu liên hệ thất bại.");
    } finally {
      setSavingId(null);
    }
  };

  const displayError =
    errorMsg ||
    (isError ? "Không tải được danh sách liên hệ tư vấn từ máy chủ." : null);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold text-slate-900">
              Quản lý Liên hệ tư vấn &amp; Đặt lịch
            </h2>
            {pendingCount > 0 && (
              <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                {pendingCount} chờ xử lý
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500">
            Theo dõi, xử lý trạng thái và quản lý danh sách khách hàng đăng ký
            tư vấn liệu trình, đặt lịch Spa
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading || isFetching}
          className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {loading || isFetching ? "Đang tải..." : "Làm mới"}
        </button>
      </div>

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMsg}
        </div>
      )}
      {displayError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {displayError}
        </div>
      )}

      {/* Bộ lọc */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo họ tên, SĐT, email, nguồn, chiến dịch..."
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none sm:col-span-2"
        />

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
        >
          <option value="all">Tất cả nguồn</option>
          {availableSources.map((src) => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="pending">Chờ xử lý</option>
          <option value="processed">Đã xử lý</option>
        </select>
      </div>

      {/* Danh sách: Card trên mobile, Table trên màn hình lớn */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        {/* Mobile Card View (< md) */}
        <div className="p-3 md:hidden">
          {loading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Đang tải dữ liệu...
            </div>
          ) : paginatedContacts.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Không có yêu cầu liên hệ nào phù hợp bộ lọc.
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedContacts.map((item) => {
                const processed = Boolean(item.isProcessed);
                const busy = savingId === item.id;
                const sourceLabel = item.trafficSource || "Website";

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-slate-900">
                          {item.fullName}
                        </h4>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          {item.phone && (
                            <a
                              href={`tel:${item.phone.replace(/\D/g, "")}`}
                              className="font-semibold text-[#0E98D8] hover:underline"
                            >
                              {item.phone}
                            </a>
                          )}
                          {item.email && <span>• {item.email}</span>}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getSourceBadgeClass(
                              sourceLabel,
                            )}`}
                          >
                            {sourceLabel}
                          </span>
                          {item.utmCampaign && (
                            <span className="text-[11px] text-slate-500">
                              ({item.utmCampaign})
                            </span>
                          )}
                        </div>
                      </div>

                      {processed ? (
                        <span className="inline-flex shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          Đã xử lý
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                          Chờ xử lý
                        </span>
                      )}
                    </div>

                    {item.subject && (
                      <p className="mt-2 text-xs font-medium text-slate-700">
                        Dịch vụ / Liệu trình: {item.subject}
                      </p>
                    )}

                    {item.message && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {item.message}
                      </p>
                    )}

                    <div className="mt-2 text-[11px] text-slate-400">
                      Thời gian gửi: {formatDateTime(getSubmittedTime(item))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleProcessed(item)}
                        className="cursor-pointer rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                      >
                        {processed ? "Mở lại" : "Đã xử lý"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openDetailModal(item)}
                        className="cursor-pointer rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Chi tiết
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(item)}
                        className="cursor-pointer rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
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

        {/* Desktop Table View (>= md) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Số điện thoại</th>
                <th className="px-4 py-3">Nguồn / Chiến dịch</th>
                <th className="px-4 py-3">
                  Dịch vụ / Liệu trình &amp; Nội dung
                </th>
                <th className="px-4 py-3">Thời gian gửi</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : paginatedContacts.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Không có yêu cầu liên hệ nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                paginatedContacts.map((item) => {
                  const processed = Boolean(item.isProcessed);
                  const busy = savingId === item.id;
                  const sourceLabel = item.trafficSource || "Website";

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {item.fullName}
                        </div>
                        {item.email && (
                          <div className="text-xs text-slate-500">
                            {item.email}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.phone ? (
                          <a
                            href={`tel:${item.phone.replace(/\D/g, "")}`}
                            className="font-medium text-[#0E98D8] hover:underline"
                          >
                            {item.phone}
                          </a>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getSourceBadgeClass(
                            sourceLabel,
                          )}`}
                        >
                          {sourceLabel}
                        </span>
                        {item.utmCampaign && (
                          <div className="mt-1 text-[11px] text-slate-500">
                            CD: {item.utmCampaign}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {item.subject && (
                          <div className="text-xs font-semibold text-slate-800">
                            {item.subject}
                          </div>
                        )}
                        <div className="line-clamp-2 max-w-md text-xs text-slate-600">
                          {item.message || "—"}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                        {formatDateTime(getSubmittedTime(item))}
                      </td>
                      <td className="px-4 py-3">
                        {processed ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Đã xử lý
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                            Chờ xử lý
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleProcessed(item)}
                            className="cursor-pointer rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            {processed ? "Chờ xử lý" : "Hoàn tất"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openDetailModal(item)}
                            className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Xem
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleDelete(item)}
                            className="cursor-pointer rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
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

        <AdminPagination
          page={page}
          pageSize={pageSize}
          totalItems={filteredContacts.length}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Modal Xem chi tiết & Cập nhật */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Chi tiết đăng ký tư vấn &amp; đặt lịch
              </h3>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="cursor-pointer text-sm font-semibold text-slate-400 hover:text-slate-700"
              >
                Đóng
              </button>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Họ và tên:</span>
                <span className="font-semibold text-slate-900">
                  {selectedItem.fullName}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Số điện thoại:</span>
                {selectedItem.phone ? (
                  <a
                    href={`tel:${selectedItem.phone.replace(/\D/g, "")}`}
                    className="font-semibold text-[#0E98D8] hover:underline"
                  >
                    {selectedItem.phone}
                  </a>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Email:</span>
                <span className="text-slate-800">
                  {selectedItem.email || "—"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Nguồn / Chiến dịch:</span>
                <span className="font-medium text-slate-800">
                  {selectedItem.trafficSource || "Website"}
                  {selectedItem.utmCampaign
                    ? ` (${selectedItem.utmCampaign})`
                    : ""}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Thời gian gửi:</span>
                <span className="text-slate-800">
                  {formatDateTime(getSubmittedTime(selectedItem))}
                </span>
              </div>
            </div>

            <form onSubmit={handleSaveDetail} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dịch vụ / Liệu trình quan tâm
                </label>
                <input
                  type="text"
                  value={detailSubject}
                  onChange={(e) => setDetailSubject(e.target.value)}
                  placeholder="Tên liệu trình chăm sóc da, massage hoặc chủ đề cần tư vấn..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nội dung tư vấn / Khung giờ mong muốn
                </label>
                <textarea
                  rows={4}
                  value={detailMessage}
                  onChange={(e) => setDetailMessage(e.target.value)}
                  placeholder="Nội dung yêu cầu tư vấn hoặc đặt lịch..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={detailProcessed}
                  onChange={(e) => setDetailProcessed(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Đánh dấu đã xử lý yêu cầu này
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={savingId === selectedItem.id}
                  className="cursor-pointer rounded-lg bg-[#0E98D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-60"
                >
                  {savingId === selectedItem.id
                    ? "Đang lưu..."
                    : "Lưu cập nhật"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
