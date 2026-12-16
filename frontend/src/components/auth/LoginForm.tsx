"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { authService } from "@/services/authService";
import { isAdminUser } from "@/lib/auth";

interface ApiErrorResponse {
  message?: string;
  Message?: string;
  title?: string;
}

export default function LoginForm() {
  const router = useRouter();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!userName.trim() || !password) {
      setErrorMessage("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }

    setLoading(true);
    try {
      const authData = await authService.login({
        userName: userName.trim(),
        password,
      });

      if (isAdminUser(authData?.role)) {
        router.push("/admin");
      } else {
        router.push("/home");
      }
      router.refresh();
    } catch (err) {
      const axiosErr = err as AxiosError<ApiErrorResponse>;
      const msg =
        axiosErr.response?.data?.message ||
        axiosErr.response?.data?.Message ||
        axiosErr.response?.data?.title ||
        "Tên đăng nhập hoặc mật khẩu không chính xác.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full space-y-5 rounded-2xl border border-slate-200/90 bg-slate-50/50 p-5 shadow-xs sm:p-6"
      noValidate
    >
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <div>
        <label
          htmlFor="userName"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Tên đăng nhập
        </label>
        <input
          id="userName"
          name="userName"
          type="text"
          autoComplete="username"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Nhập tên đăng nhập"
          disabled={loading}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0E98D8] focus:outline-none focus:ring-2 focus:ring-[#0E98D8]/20 disabled:bg-slate-100"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Mật khẩu
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
            disabled={loading}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-14 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0E98D8] focus:outline-none focus:ring-2 focus:ring-[#0E98D8]/20 disabled:bg-slate-100"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-slate-500 transition hover:text-slate-800"
          >
            {showPassword ? "Ẩn" : "Hiện"}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#0E98D8] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0c82b9] focus:outline-none focus:ring-2 focus:ring-[#0E98D8]/40 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
