"use client";

import React, { useEffect, useState } from "react";
import { settingService } from "@/services/settingService";

const DEFAULT_PHONE = "0845628668";

function resolveZaloHref(rawZalo?: string, fallbackPhone?: string): string {
  const trimmed = (rawZalo || "").trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const digits = (trimmed || fallbackPhone || DEFAULT_PHONE).replace(/\D/g, "");
  return `https://zalo.me/${digits || DEFAULT_PHONE}`;
}

export function FloatingContactButtons() {
  const [facebookUrl, setFacebookUrl] = useState<string>("#facebook");
  const [zaloHref, setZaloHref] = useState<string>(
    `https://zalo.me/${DEFAULT_PHONE}`,
  );
  const [hotline, setHotline] = useState<string>(DEFAULT_PHONE);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const list = await settingService.getAll();
        if (!active || !Array.isArray(list)) return;

        const map = new Map<string, string>();
        for (const item of list) {
          if (item?.key) {
            map.set(item.key.trim().toLowerCase(), (item.value || "").trim());
          }
        }

        const fb = map.get("facebook_url") || map.get("facebook");
        const hl =
          map.get("hotline_phone") || map.get("hotline") || map.get("phone");
        const zl =
          map.get("zalo_phone") || map.get("zalo_url") || map.get("zalo");

        if (fb) setFacebookUrl(fb);
        if (hl) setHotline(hl);
        if (zl || hl) {
          setZaloHref(resolveZaloHref(zl, hl || DEFAULT_PHONE));
        }
      } catch {
        // Giữ mặc định nếu API lỗi
      }
    };

    void loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const cleanHotline = hotline.replace(/\D/g, "") || DEFAULT_PHONE;
  const isExternalFb =
    facebookUrl.startsWith("http://") || facebookUrl.startsWith("https://");

  return (
    <div className="fixed bottom-4 left-4 z-30 flex flex-col gap-2.5">
      <a
        href={facebookUrl}
        target={isExternalFb ? "_blank" : undefined}
        rel={isExternalFb ? "noopener noreferrer" : undefined}
        aria-label="Chat Facebook"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] text-base font-extrabold text-white shadow-md transition hover:scale-105"
      >
        f
      </a>
      <a
        href={zaloHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat Zalo"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0068ff] text-[11px] font-black text-white shadow-md transition hover:scale-105"
      >
        Zalo
      </a>
      <a
        href={`tel:${cleanHotline}`}
        aria-label="Gọi Hotline"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e11d2a] text-white shadow-md transition hover:scale-105"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.2 2.2Z" />
        </svg>
      </a>
    </div>
  );
}
