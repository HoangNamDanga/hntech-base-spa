import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import { CartProvider } from "@/context/CartContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "HNTech Spa — Chăm sóc sắc đẹp & Thư giãn trị liệu",
    template: "%s | HNTech Spa",
  },
  description:
    "Hệ thống đặt lịch dịch vụ Spa, chăm sóc da, liệu trình thư giãn và quản trị nội dung HNTech Spa.",
  icons: {
    icon: [{ url: "/logo-spa.jpg?v=2", type: "image/jpeg" }],
    shortcut: "/logo-spa.jpg?v=2",
    apple: "/logo-spa.jpg?v=2",
  },
  openGraph: {
    title: "HNTech Spa — Chăm sóc sắc đẹp & Thư giãn trị liệu",
    description:
      "Trải nghiệm dịch vụ Spa, chăm sóc da, liệu trình thư giãn và đặt lịch trực tuyến tại HNTech Spa.",
    images: ["/logo-spa.jpg"],
    locale: "vi_VN",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900">
        <QueryProvider>
          <CartProvider>{children}</CartProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
