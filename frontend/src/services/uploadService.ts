import apiClient, { ASSET_BASE_URL } from "./apiClient";

export type UploadFolder =
  | "general"
  | "banners"
  | "courses"
  | "news"
  | "pages"
  | "settings";

export interface UploadImageResponse {
  fileName: string;
  folder: string;
  url: string; // Ví dụ: "/uploads/courses/abc123.jpg"
  fullUrl: string;
  size: number;
}

const ENDPOINT = "/upload";

export const uploadService = {
  uploadImage: async (
    file: File,
    folder: UploadFolder = "general",
  ): Promise<UploadImageResponse> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await apiClient.post<UploadImageResponse>(
      `${ENDPOINT}/image`,
      formData,
      {
        params: { folder },
      },
    );
    return res.data;
  },

  deleteImage: async (filePath: string): Promise<void> => {
    await apiClient.delete(ENDPOINT, {
      params: { path: filePath },
    });
  },

  // Helper ghép URL ảnh để hiển thị ở <img> trên giao diện
  resolveImageUrl: (url?: string | null): string => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    const cleanPath = url.startsWith("/") ? url : `/${url}`;
    return `${ASSET_BASE_URL}${cleanPath}`;
  },
};
