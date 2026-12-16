"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminUserDto,
  adminUserService,
  UserRole,
} from "@/services/adminUserService";

interface UsersManagerProps {
  currentUserId?: number;
}

export default function UsersManager({ currentUserId }: UsersManagerProps) {
  const queryClient = useQueryClient();
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // State cho modal đổi mật khẩu
  const [passwordTargetUser, setPasswordTargetUser] =
    useState<AdminUserDto | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const {
    data: users = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-users", keyword],
    queryFn: () => adminUserService.getAll(keyword),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: number; role: UserRole }) =>
      adminUserService.updateRole(id, { role }),
    onSuccess: (res) => {
      setFeedback({
        type: "success",
        text: res?.message || "Đã cập nhật vai trò tài khoản.",
      });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err: any) => {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.message ||
          "Không thể cập nhật vai trò tài khoản.",
      });
    },
  });

  const statusMutation = useMutation({
    mutationFn: (id: number) => adminUserService.toggleStatus(id),
    onSuccess: (res) => {
      setFeedback({
        type: "success",
        text: res?.message || "Đã cập nhật trạng thái tài khoản.",
      });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err: any) => {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.message ||
          "Không thể cập nhật trạng thái tài khoản.",
      });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) =>
      adminUserService.changePassword({
        targetUserId: id,
        newPassword: password,
      }),
    onSuccess: (res, variables) => {
      const targetName = passwordTargetUser?.username || `#${variables.id}`;
      setFeedback({
        type: "success",
        text:
          res?.message ||
          `Đã cập nhật mật khẩu mới cho tài khoản "${targetName}".`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      closePasswordModal();
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        "Không thể đổi mật khẩu cho tài khoản này.";
      setPasswordError(msg);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setKeyword(searchInput.trim());
  };

  const handleResetSearch = () => {
    setSearchInput("");
    setKeyword("");
    setFeedback(null);
  };

  const handleToggleRole = (user: AdminUserDto) => {
    const nextRole: UserRole = user.role === "Admin" ? "User" : "Admin";
    const confirmMessage =
      nextRole === "Admin"
        ? `Cấp quyền Admin quản trị CMS cho tài khoản "${user.username}" (${user.email})?`
        : `Hạ quyền tài khoản "${user.username}" (${user.email}) xuống User?`;

    if (!window.confirm(confirmMessage)) return;
    setFeedback(null);
    roleMutation.mutate({ id: user.id, role: nextRole });
  };

  const handleToggleStatus = (user: AdminUserDto) => {
    const actionText = user.isActive ? "khóa" : "mở khóa";
    if (
      !window.confirm(
        `Bạn có chắc muốn ${actionText} tài khoản "${user.username}" (${user.email})?`,
      )
    ) {
      return;
    }
    setFeedback(null);
    statusMutation.mutate(user.id);
  };

  const openPasswordModal = (user: AdminUserDto) => {
    setFeedback(null);
    setPasswordTargetUser(user);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
  };

  const closePasswordModal = () => {
    setPasswordTargetUser(null);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
  };

  const handleSubmitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTargetUser) return;

    setPasswordError(null);
    const trimmed = newPassword.trim();

    if (trimmed.length < 6) {
      setPasswordError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    if (trimmed !== confirmPassword.trim()) {
      setPasswordError("Xác nhận mật khẩu mới không khớp.");
      return;
    }

    passwordMutation.mutate({
      id: passwordTargetUser.id,
      password: trimmed,
    });
  };

  const isMutating =
    roleMutation.isPending ||
    statusMutation.isPending ||
    passwordMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý Tài khoản &amp; Phân quyền
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Cấp hoặc thu hồi quyền Admin quản trị CMS, đổi mật khẩu và khóa/mở
            khóa tài khoản người dùng.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm username, email..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-64"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Tìm kiếm
          </button>
          {keyword && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Xóa lọc
            </button>
          )}
        </form>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {isError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          Không thể tải danh sách tài khoản. Vui lòng thử lại.
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Chế độ Mobile: Danh sách Card */}
        <div className="divide-y divide-slate-200 md:hidden">
          {isLoading ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              Đang tải danh sách tài khoản...
            </div>
          ) : users.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500">
              Không tìm thấy tài khoản nào.
            </div>
          ) : (
            users.map((user) => {
              const isSelf =
                currentUserId !== undefined && user.id === currentUserId;
              const canDemoteSelf = isSelf && user.role === "Admin";

              return (
                <div key={user.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">
                          {user.username}
                        </span>
                        {isSelf && (
                          <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700">
                            Bạn
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {user.email}
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        user.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {user.isActive ? "Hoạt động" : "Đã khóa"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <div>
                      <span className="text-slate-500">Vai trò: </span>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 font-semibold ${
                          user.role === "Admin"
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-slate-200/80 text-slate-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>
                    <div className="text-slate-500">
                      Tạo:{" "}
                      {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => openPasswordModal(user)}
                      className="flex-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Đổi mật khẩu
                    </button>

                    <button
                      type="button"
                      disabled={isMutating || canDemoteSelf}
                      onClick={() => handleToggleRole(user)}
                      title={
                        canDemoteSelf
                          ? "Không thể tự hạ quyền Admin của chính mình"
                          : undefined
                      }
                      className="flex-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {user.role === "Admin" ? "Hạ xuống User" : "Cấp Admin"}
                    </button>

                    <button
                      type="button"
                      disabled={isMutating || isSelf}
                      onClick={() => handleToggleStatus(user)}
                      title={
                        isSelf
                          ? "Không thể tự khóa tài khoản đang đăng nhập"
                          : undefined
                      }
                      className={`rounded-lg border px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                        user.isActive
                          ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {user.isActive ? "Khóa" : "Mở khóa"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Chế độ Desktop/Tablet: Bảng */}
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Tài khoản</th>
                <th className="px-4 py-3.5">Vai trò</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5">Ngày tạo</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Không tìm thấy tài khoản nào.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isSelf =
                    currentUserId !== undefined && user.id === currentUserId;
                  const canDemoteSelf = isSelf && user.role === "Admin";

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900">
                            {user.username}
                          </span>
                          {isSelf && (
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700">
                              Bạn
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {user.email}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            user.role === "Admin"
                              ? "bg-indigo-100 text-indigo-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            user.isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {user.isActive ? "Hoạt động" : "Đã khóa"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => openPasswordModal(user)}
                            className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Đổi mật khẩu
                          </button>

                          <button
                            type="button"
                            disabled={isMutating || canDemoteSelf}
                            onClick={() => handleToggleRole(user)}
                            title={
                              canDemoteSelf
                                ? "Không thể tự hạ quyền Admin của chính mình"
                                : undefined
                            }
                            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            {user.role === "Admin"
                              ? "Hạ xuống User"
                              : "Cấp quyền Admin"}
                          </button>

                          <button
                            type="button"
                            disabled={isMutating || isSelf}
                            onClick={() => handleToggleStatus(user)}
                            title={
                              isSelf
                                ? "Không thể tự khóa tài khoản đang đăng nhập"
                                : undefined
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                              user.isActive
                                ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {user.isActive ? "Khóa" : "Mở khóa"}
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

      {/* Modal đổi mật khẩu tài khoản */}
      {passwordTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Đổi mật khẩu tài khoản
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Tài khoản:{" "}
                  <span className="font-semibold text-slate-800">
                    {passwordTargetUser.username}
                  </span>{" "}
                  ({passwordTargetUser.email})
                </p>
              </div>
              <button
                type="button"
                onClick={closePasswordModal}
                disabled={passwordMutation.isPending}
                className="rounded-lg px-2 py-1 text-sm font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitPassword} className="mt-4 space-y-4">
              {passwordError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {passwordError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mật khẩu mới *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Xác nhận mật khẩu mới *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closePasswordModal}
                  disabled={passwordMutation.isPending}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={passwordMutation.isPending}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {passwordMutation.isPending
                    ? "Đang lưu..."
                    : "Lưu mật khẩu mới"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
