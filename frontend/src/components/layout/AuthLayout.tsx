import AuthNavbar from "./AuthNavbar";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const SPA_GRID_ITEMS = [
  {
    code: "01",
    label: "Chăm sóc da",
    desc: "Liệu trình phục hồi và nuôi dưỡng làn da êm dịu.",
  },
  {
    code: "02",
    label: "Thư giãn trị liệu",
    desc: "Không gian tĩnh tại giúp giải tỏa căng thẳng hằng ngày.",
  },
  {
    code: "03",
    label: "Đặt lịch tiện lợi",
    desc: "Chủ động khung giờ hẹn và theo dõi lịch sử dịch vụ.",
  },
  {
    code: "04",
    label: "Ưu đãi hội viên",
    desc: "Cập nhật gói liệu trình và quyền lợi dành riêng cho khách hàng.",
  },
];

export default function AuthLayout({
  children,
  title,
  subtitle,
}: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen w-full bg-gradient-to-br from-stone-900 via-teal-950 to-slate-900 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:28px_28px]"
      />

      <AuthNavbar />

      {/* 1. Khung grid chữ bên trái */}
      <aside className="relative z-10 hidden min-h-screen w-1/2 flex-col justify-between border-r border-white/10 p-10 lg:flex xl:p-14">
        <div className="space-y-4 pt-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-teal-100">
            <span className="h-2 w-2 rounded-full bg-teal-300" />
            HNTech Spa • Chăm sóc &amp; Thư giãn
          </span>
          <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-white">
            Không gian chăm sóc sắc đẹp và thư giãn dành cho bạn.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-stone-200/90">
            Quản lý tài khoản hội viên, đặt lịch liệu trình spa nhanh chóng và
            trải nghiệm dịch vụ tận tâm.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {SPA_GRID_ITEMS.map((item) => (
            <div
              key={item.code}
              className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
            >
              <span className="text-[11px] font-semibold tracking-widest text-teal-200">
                {item.code}
              </span>
              <p className="mt-1 text-sm font-semibold text-white">
                {item.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone-200/85">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-4 text-xs text-stone-300">
          <span>Dịu nhẹ • Chu đáo • Tận tâm</span>
          <span className="text-teal-200">HNTech Spa</span>
        </div>
      </aside>

      {/* 2. Phần form bên phải trên nền xanh đồng bộ */}
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-6 sm:p-12 lg:w-1/2">
        <div className="w-full max-w-sm pt-16 sm:max-w-md">
          <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">
            {title}
          </h1>
          <p className="mb-8 text-sm text-teal-100/80 sm:text-base">
            {subtitle}
          </p>

          {children}
        </div>
      </div>
    </div>
  );
}
