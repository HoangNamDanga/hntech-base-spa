import apiClient from "./apiClient";

export interface NewsDto {
  id: number;
  title: string;
  slug: string;
  summary?: string | null;
  content?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  publishedAt?: string;
  createdAt?: string;
}

export interface CreateNewsDto {
  title: string;
  slug: string;
  summary?: string;
  content?: string;
  imageUrl?: string;
  isActive?: boolean;
}

export type UpdateNewsDto = CreateNewsDto;

const ENDPOINT = "/news";

export const newsService = {
  getAll: async (): Promise<NewsDto[]> => {
    const res = await apiClient.get<NewsDto[]>(ENDPOINT);
    return res.data;
  },

  getById: async (id: number): Promise<NewsDto> => {
    const res = await apiClient.get<NewsDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  getBySlug: async (slug: string): Promise<NewsDto> => {
    const res = await apiClient.get<NewsDto>(
      `${ENDPOINT}/slug/${encodeURIComponent(slug)}`,
    );
    return res.data;
  },

  create: async (payload: CreateNewsDto): Promise<NewsDto> => {
    const res = await apiClient.post<NewsDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (id: number, payload: UpdateNewsDto): Promise<NewsDto> => {
    const res = await apiClient.put<NewsDto>(`${ENDPOINT}/${id}`, payload);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
