import type { Metadata } from "next";
import RecruitmentClient from "@/components/recruitment/RecruitmentClient";

export const metadata: Metadata = {
  title: "Tuyển dụng | HNTech Spa",
  description:
    "Cơ hội nghề nghiệp tại HNTech Spa: Kỹ thuật viên Spa, Chuyên viên tư vấn, Lễ tân và nhân sự vận hành tại Hà Nội.",
};

export default function RecruitmentPage() {
  return <RecruitmentClient />;
}
