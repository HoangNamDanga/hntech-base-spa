import Link from "next/link";
import AuthLayout from "@/components/layout/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthLayout
      title="Chào mừng đến với HNTech Spa"
      subtitle="Đăng nhập để quản lý lịch hẹn, liệu trình và tài khoản hội viên"
    >
      <LoginForm />
      <p className="mt-6 text-center text-sm text-gray-600">
        Chưa có tài khoản hội viên?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#0E98D8] hover:underline"
        >
          Đăng ký ngay
        </Link>
      </p>
    </AuthLayout>
  );
}
