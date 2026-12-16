import apiClient from "./apiClient";

export interface PageDto {
  id: number;
  title: string;
  slug: string;
  content?: string | null;
  isActive: boolean;
}

export interface CreatePageDto {
  title: string;
  slug: string;
  content?: string;
  isActive?: boolean;
}

export type UpdatePageDto = CreatePageDto;

const ENDPOINT = "/pages";

export const pageService = {
  getAll: async (): Promise<PageDto[]> => {
    const res = await apiClient.get<PageDto[]>(ENDPOINT);
    return res.data;
  },

  getById: async (id: number): Promise<PageDto> => {
    const res = await apiClient.get<PageDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  getBySlug: async (slug: string): Promise<PageDto> => {
    const res = await apiClient.get<PageDto>(
      `${ENDPOINT}/slug/${encodeURIComponent(slug)}`,
    );
    return res.data;
  },

  create: async (payload: CreatePageDto): Promise<PageDto> => {
    const res = await apiClient.post<PageDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (id: number, payload: UpdatePageDto): Promise<PageDto> => {
    const res = await apiClient.put<PageDto>(`${ENDPOINT}/${id}`, payload);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
