import Link from "next/link";
import AuthLayout from "@/components/layout/AuthLayout";
import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Đăng ký tài khoản hội viên"
      subtitle="Nhập thông tin để tạo tài khoản và đặt lịch dịch vụ tại Spa"
    >
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-gray-600">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#0E98D8] hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </AuthLayout>
  );
}
