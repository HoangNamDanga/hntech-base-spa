import { Suspense } from "react";
import HomeView from "@/components/home/HomeView";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <HomeView />
    </Suspense>
  );
}
