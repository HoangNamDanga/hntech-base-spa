export interface LeadSourceData {
  trafficSource: string;
  utmCampaign?: string;
}

const STORAGE_KEY = "hntech_lead_source";

export function captureLeadSource(): LeadSourceData {
  if (typeof window === "undefined") {
    return { trafficSource: "Website" };
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get("utm_source")?.trim().toLowerCase() || "";
  const utmCampaign = params.get("utm_campaign")?.trim() || undefined;
  const gclid = params.get("gclid")?.trim();
  const fbclid = params.get("fbclid")?.trim();
  const pathname = window.location.pathname.toLowerCase();

  const isLandingPage =
    pathname.startsWith("/lp") || pathname.includes("landing");

  let trafficSource = "";

  if (gclid || utmSource.includes("google")) {
    trafficSource = "Google Ads";
  } else if (fbclid || utmSource.includes("facebook") || utmSource === "fb") {
    trafficSource = "Facebook Ads";
  } else if (utmSource) {
    trafficSource = utmSource;
  } else if (isLandingPage) {
    trafficSource = "Landing Page";
  }

  if (trafficSource) {
    const data: LeadSourceData = { trafficSource, utmCampaign };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
    return data;
  }

  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved) as LeadSourceData;
    }
  } catch {
    // Bỏ qua lỗi parse
  }

  return { trafficSource: isLandingPage ? "Landing Page" : "Website" };
}
