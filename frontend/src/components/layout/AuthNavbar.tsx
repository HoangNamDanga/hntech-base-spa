import Image from "next/image";
import Link from "next/link";

export default function AuthNavbar() {
  return (
    <nav className="absolute top-0 left-0 z-10 w-full p-5 sm:p-6">
      <Link
        href="/"
        className="group inline-flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/95 px-3.5 py-2 shadow-sm backdrop-blur transition hover:border-[#0E98D8]/40 hover:bg-white"
      >
        <Image
          src="/logo-spa.jpg"
          alt="HNTech Spa Logo"
          width={80}
          height={80}
          priority
          className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-slate-200/70"
        />
        <div className="leading-tight">
          <div className="text-sm font-extrabold tracking-tight text-slate-900 group-hover:text-[#0E98D8]">
            HNTech Spa
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Spa &amp; Wellness
          </div>
        </div>
      </Link>
    </nav>
  );
}
