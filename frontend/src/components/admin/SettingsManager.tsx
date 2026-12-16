"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SettingDto, CreateSettingDto } from "@/services/settingService";
import {
  useCreateSettingMutation,
  useDeleteSettingMutation,
  useSettingsQuery,
  useUpdateSettingMutation,
} from "@/hooks/useSettings";

interface QuickFieldConfig {
  key: string;
  label: string;
  placeholder: string;
  helper?: string;
}

const QUICK_FIELDS: QuickFieldConfig[] = [
  {
    key: "site_name",
    label: "Tên thương hiệu / Spa",
    placeholder: "HNTech Spa & Wellness",
  },
  {
    key: "hotline_phone",
    label: "Số điện thoại Hotline (nút gọi nổi)",
    placeholder: "0845628668",
    helper: "Dùng cho nút gọi điện nổi và liên kết tel: trên trang chủ",
  },
  {
    key: "zalo_phone",
    label: "Số điện thoại / ID Zalo (nút Zalo nổi)",
    placeholder: "0845628668",
    helper: "Dùng cho nút chat Zalo nổi trên trang chủ",
  },
  {
    key: "contact_email",
    label: "Email liên hệ",
    placeholder: "contact@hntechedu.vn",
  },
  {
    key: "address",
    label: "Địa chỉ Spa",
    placeholder: "Xã Đại Thanh, Thành phố Hà Nội",
  },
  {
    key: "footer_text",
    label: "Nội dung bản quyền Footer",
    placeholder: "© 2026 - Bản quyền thuộc về HNTech Spa & Wellness.",
  },
];

export default function SettingsManager() {
  const {
    data: rawSettings = [],
    isLoading: loading,
    isFetching,
    refetch,
  } = useSettingsQuery();
  const createSettingMutation = useCreateSettingMutation();
  const updateSettingMutation = useUpdateSettingMutation();
  const deleteSettingMutation = useDeleteSettingMutation();

  const settings = useMemo(
    () => (Array.isArray(rawSettings) ? rawSettings : []),
    [rawSettings],
  );

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // State cho form cấu hình nhanh theo key chuẩn
  const [quickValues, setQuickValues] = useState<Record<string, string>>({});
  const [savingQuick, setSavingQuick] = useState(false);

  // Tìm kiếm & modal thêm/sửa cặp key-value tùy chỉnh
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SettingDto | null>(null);
  const [formKey, setFormKey] = useState("");
  const [formValue, setFormValue] = useState("");
  const [savingModal, setSavingModal] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const prevQuickValuesRef = useRef<string>("");

  useEffect(() => {
    const nextMap: Record<string, string> = {};
    for (const field of QUICK_FIELDS) {
      const found = settings.find((s) => s.key === field.key);
      nextMap[field.key] = found?.value ?? "";
    }

    const serialized = JSON.stringify(nextMap);
    if (serialized !== prevQuickValuesRef.current) {
      prevQuickValuesRef.current = serialized;
      setQuickValues(nextMap);
    }
  }, [settings]);

  const filteredSettings = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return settings;
    return settings.filter(
      (item) =>
        (item.key || "").toLowerCase().includes(keyword) ||
        (item.value || "").toLowerCase().includes(keyword),
    );
  }, [settings, search]);

  const handleSaveQuickSettings = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();
    setSavingQuick(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      for (const field of QUICK_FIELDS) {
        const rawValue = (quickValues[field.key] ?? "").trim();
        const existing = settings.find(
          (item) => item.key.toLowerCase() === field.key.toLowerCase(),
        );

        if (existing) {
          if ((existing.value ?? "") !== rawValue) {
            await updateSettingMutation.mutateAsync({
              id: existing.id,
              payload: {
                key: existing.key,
                value: rawValue,
              },
            });
          }
        } else if (rawValue !== "") {
          await createSettingMutation.mutateAsync({
            key: field.key,
            value: rawValue,
          });
        }
      }

      setSuccessMsg("Đã lưu cấu hình nhanh hệ thống Spa.");
    } catch {
      setErrorMsg("Lưu cấu hình nhanh thất bại, vui lòng thử lại.");
    } finally {
      setSavingQuick(false);
    }
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setFormKey("");
    setFormValue("");
    setModalOpen(true);
  };

  const openEditModal = (item: SettingDto) => {
    setEditingItem(item);
    setFormKey(item.key || "");
    setFormValue(item.value || "");
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedKey = formKey.trim();
    if (!trimmedKey) {
      setErrorMsg("Vui lòng nhập Key cài đặt.");
      return;
    }

    setSavingModal(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload: CreateSettingDto = {
      key: trimmedKey,
      value: formValue,
    };

    try {
      if (editingItem) {
        await updateSettingMutation.mutateAsync({
          id: editingItem.id,
          payload,
        });
        setSuccessMsg(`Đã cập nhật cài đặt "${trimmedKey}".`);
      } else {
        await createSettingMutation.mutateAsync(payload);
        setSuccessMsg(`Đã thêm cài đặt "${trimmedKey}".`);
      }
      setModalOpen(false);
    } catch {
      setErrorMsg("Lưu cài đặt thất bại, vui lòng kiểm tra lại.");
    } finally {
      setSavingModal(false);
    }
  };

  const handleDelete = async (item: SettingDto) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa cài đặt "${item.key}"?`,
    );
    if (!confirmed) return;

    setDeletingId(item.id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await deleteSettingMutation.mutateAsync(item.id);
      setSuccessMsg(`Đã xóa cài đặt "${item.key}".`);
    } catch {
      setErrorMsg("Xóa cài đặt thất bại.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Cài đặt hệ thống Spa
          </h2>
          <p className="text-sm text-slate-500">
            Quản lý thông tin liên hệ Spa, nút gọi/Zalo, địa chỉ chi nhánh và
            các tham số cấu hình key-value
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={loading || isFetching}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {loading || isFetching ? "Đang tải..." : "Làm mới"}
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="cursor-pointer rounded-lg bg-[#0E98D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c82b9]"
          >
            + Thêm tham số
          </button>
        </div>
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

      {/* Form cấu hình nhanh các trường phổ biến */}
      <form
        onSubmit={handleSaveQuickSettings}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6"
      >
        <div className="mb-4 border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900">
            Cấu hình nhanh thông tin Spa &amp; liên hệ
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Tự động tạo mới nếu key chưa có hoặc cập nhật nếu key đã tồn tại
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {QUICK_FIELDS.map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {field.label}{" "}
                <span className="font-mono font-normal text-slate-400">
                  ({field.key})
                </span>
              </label>
              <input
                type="text"
                value={quickValues[field.key] ?? ""}
                onChange={(e) =>
                  setQuickValues((prev) => ({
                    ...prev,
                    [field.key]: e.target.value,
                  }))
                }
                placeholder={field.placeholder}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
              />
              {field.helper && (
                <p className="mt-1 text-[11px] text-slate-400">
                  {field.helper}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={savingQuick || loading}
            className="cursor-pointer rounded-lg bg-[#0E98D8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-60"
          >
            {savingQuick ? "Đang lưu..." : "Lưu cấu hình nhanh"}
          </button>
        </div>
      </form>

      {/* Danh sách toàn bộ Key - Value */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Danh sách tham số cài đặt ({filteredSettings.length})
            </h3>
            <p className="text-xs text-slate-500">
              Quản lý trực tiếp toàn bộ bản ghi key-value trong hệ thống
            </p>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo key hoặc value..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0E98D8] focus:outline-none sm:w-72"
          />
        </div>

        {/* Mobile View */}
        <div className="p-3 md:hidden">
          {loading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Đang tải dữ liệu...
            </div>
          ) : filteredSettings.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Chưa có tham số cài đặt nào.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSettings.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                >
                  <div className="font-mono text-xs font-bold text-[#0E98D8]">
                    {item.key}
                  </div>
                  <p className="mt-1.5 break-all text-sm text-slate-800">
                    {item.value || "—"}
                  </p>
                  <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="cursor-pointer rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item)}
                      className="cursor-pointer rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Key</th>
                <th className="px-4 py-3">Value</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : filteredSettings.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Chưa có tham số cài đặt nào.
                  </td>
                </tr>
              ) : (
                filteredSettings.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {item.key}
                    </td>
                    <td className="max-w-xl break-all px-4 py-3 text-sm text-slate-700">
                      {item.value || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="cursor-pointer rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDelete(item)}
                          className="cursor-pointer rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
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
      </div>

      {/* Modal Thêm / Sửa Key - Value */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingItem ? "Cập nhật tham số" : "Thêm tham số cài đặt"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer text-sm font-semibold text-slate-400 hover:text-slate-700"
              >
                Đóng
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Key *
                </label>
                <input
                  type="text"
                  value={formKey}
                  onChange={(e) => setFormKey(e.target.value)}
                  placeholder="vd: hotline_phone, zalo_phone, opening_hours..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Value
                </label>
                <textarea
                  rows={3}
                  value={formValue}
                  onChange={(e) => setFormValue(e.target.value)}
                  placeholder="Nhập giá trị cài đặt..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0E98D8] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingModal}
                  className="cursor-pointer rounded-lg bg-[#0E98D8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c82b9] disabled:opacity-60"
                >
                  {savingModal ? "Đang lưu..." : "Lưu lại"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
