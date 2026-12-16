export type StatusFilter = "all" | "active" | "inactive";

export interface NewsFormState {
  title: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl: string;
  isActive: boolean;
}

export const EMPTY_FORM: NewsFormState = {
  title: "",
  slug: "",
  summary: "",
  content: "",
  imageUrl: "",
  isActive: true,
};

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function stripHtml(html = ""): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractUploadedUrl(res: unknown): string {
  if (typeof res === "string") return res;
  if (res && typeof res === "object") {
    const obj = res as {
      url?: string;
      imageUrl?: string;
      data?: { url?: string; imageUrl?: string };
    };
    return obj.url || obj.imageUrl || obj.data?.url || obj.data?.imageUrl || "";
  }
  return "";
}
