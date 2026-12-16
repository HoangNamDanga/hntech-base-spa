import apiClient from "./apiClient";

export interface BannerDto {
  id: number;
  title?: string | null;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  sortOrder?: number;
  isActive: boolean;
}

export interface CreateBannerDto {
  title?: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export type UpdateBannerDto = CreateBannerDto;

const ENDPOINT = "/banners";

export const bannerService = {
  getAll: async (): Promise<BannerDto[]> => {
    const res = await apiClient.get<BannerDto[]>(ENDPOINT);
    return res.data;
  },

  getById: async (id: number): Promise<BannerDto> => {
    const res = await apiClient.get<BannerDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  create: async (payload: CreateBannerDto): Promise<BannerDto> => {
    const res = await apiClient.post<BannerDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (id: number, payload: UpdateBannerDto): Promise<BannerDto> => {
    const res = await apiClient.put<BannerDto>(`${ENDPOINT}/${id}`, payload);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
