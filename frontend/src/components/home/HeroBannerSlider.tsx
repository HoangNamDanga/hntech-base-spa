"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { BannerDto } from "@/services/bannerService";
import { uploadService } from "@/services/uploadService";

interface HeroBannerSliderProps {
  banners?: BannerDto[];
  autoPlayMs?: number;
  fallbackHref?: string;
}

export default function HeroBannerSlider({
  banners = [],
  autoPlayMs = 4500,
  fallbackHref = "#contact",
}: HeroBannerSliderProps) {
  const activeBanners = useMemo(() => {
    const filtered = (banners || []).filter((b) => {
      const active =
        b.isActive ?? (b as { IsActive?: boolean }).IsActive ?? true;
      const img = b.imageUrl || (b as { ImageUrl?: string }).ImageUrl;
      return Boolean(active) && Boolean(img);
    });
    return filtered.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  }, [banners]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    if (currentIndex >= activeBanners.length) {
      setCurrentIndex(0);
    }
  }, [activeBanners.length, currentIndex]);

  useEffect(() => {
    if (activeBanners.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, autoPlayMs);
    return () => window.clearInterval(timer);
  }, [activeBanners.length, autoPlayMs, paused]);

  const goPrev = () => {
    if (activeBanners.length <= 1) return;
    setCurrentIndex(
      (prev) => (prev - 1 + activeBanners.length) % activeBanners.length,
    );
  };

  const goNext = () => {
    if (activeBanners.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const deltaX = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) goNext();
      else goPrev();
    }
  };

  if (activeBanners.length === 0) {
    return null;
  }

  const renderSlideLink = (banner: BannerDto, children: React.ReactNode) => {
    const targetUrl = banner.linkUrl?.trim() || fallbackHref;
    const isInternalLink = targetUrl.startsWith("/");

    if (isInternalLink) {
      return (
        <Link
          href={targetUrl}
          className="flex h-full w-full items-center justify-center"
        >
          {children}
        </Link>
      );
    }
    return (
      <a
        href={targetUrl}
        className="flex h-full w-full items-center justify-center"
      >
        {children}
      </a>
    );
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="group relative w-full select-none overflow-hidden bg-[#F4F2EA]"
    >
      <div
        className="flex w-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {activeBanners.map((banner, idx) => {
          const isActive = idx === currentIndex;

          return (
            <div
              key={banner.id}
              className="relative flex max-h-[78vh] min-h-[260px] w-full shrink-0 items-center justify-center overflow-hidden bg-gradient-to-r from-[#EEF3EC] via-[#F6F4EC] to-[#E8EFE6] sm:min-h-[420px] lg:min-h-[540px]"
            >
              {renderSlideLink(
                banner,
                <img
                  src={uploadService.resolveImageUrl(banner.imageUrl)}
                  alt={banner.title || "Banner liệu trình Spa"}
                  draggable={false}
                  style={{
                    transitionDuration: isActive ? `${autoPlayMs}ms` : "500ms",
                  }}
                  className={`max-h-[78vh] w-full object-contain transition-transform ease-out ${
                    isActive ? "scale-[1.035]" : "scale-100"
                  }`}
                />,
              )}
            </div>
          );
        })}
      </div>

      {activeBanners.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Slide trước"
            className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-emerald-900/15 bg-white/85 text-xl font-bold text-emerald-900 shadow-md backdrop-blur-xs transition hover:bg-emerald-700 hover:text-white sm:left-6 sm:h-11 sm:w-11"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Slide tiếp theo"
            className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-emerald-900/15 bg-white/85 text-xl font-bold text-emerald-900 shadow-md backdrop-blur-xs transition hover:bg-emerald-700 hover:text-white sm:right-6 sm:h-11 sm:w-11"
          >
            ›
          </button>

          <div className="absolute bottom-3.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-emerald-950/40 px-3.5 py-1.5 backdrop-blur-xs">
            {activeBanners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                aria-label={`Chuyển tới slide ${idx + 1}`}
                className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? "w-7 bg-emerald-400"
                    : "w-2.5 bg-white/80 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
