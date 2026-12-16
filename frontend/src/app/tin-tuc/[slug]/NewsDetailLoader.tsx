"use client";

import { use } from "react";
import NewsDetailClient from "./NewsDetailClient";

interface NewsDetailLoaderProps {
  params: Promise<{ slug: string }>;
}

export default function NewsDetailLoader({ params }: NewsDetailLoaderProps) {
  const { slug } = use(params);
  return <NewsDetailClient slug={decodeURIComponent(slug || "")} />;
}
