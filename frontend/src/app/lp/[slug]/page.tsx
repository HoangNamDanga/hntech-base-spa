import { Suspense } from "react";

import SpaGenericLandingClient from "./SpaGenericLandingClient";
import MassageLandingClient from "../MassageLandingClient";
import SkinRecoveryLandingClient from "../SkinRecoveryLandingClient";
import BookingPromoLandingClient from "../BookingPromoLandingClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function SpaLandingContent({ params }: PageProps) {
  const { slug: rawSlug } = await params;
  const slug = (rawSlug || "").toLowerCase();

  switch (slug) {
    case "tri-lieu-massage":
      return <MassageLandingClient slug={slug} />;
    case "cham-soc-phuc-hoi-da":
      return <SkinRecoveryLandingClient slug={slug} />;
    case "uu-dai-dat-lich":
      return <BookingPromoLandingClient slug={slug} />;
    default:
      return <SpaGenericLandingClient slug={slug} />;
  }
}

export default function SpaLandingPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Đang tải trang ưu đãi dịch vụ Spa...
        </div>
      }
    >
      <SpaLandingContent params={params} />
    </Suspense>
  );
}
