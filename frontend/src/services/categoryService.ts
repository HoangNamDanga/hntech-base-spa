import apiClient from "./apiClient";

export interface CategoryDto {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  categoryType: string;
  displayOrder: number;
  isActive: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export interface CreateCategoryDto {
  title: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  categoryType?: string;
  displayOrder?: number;
  isActive?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export type UpdateCategoryDto = CreateCategoryDto;

export interface CategoryQueryParams {
  isActive?: boolean;
  categoryType?: string;
}

const ENDPOINT = "/categories";

export const categoryService = {
  getAll: async (params?: CategoryQueryParams): Promise<CategoryDto[]> => {
    const res = await apiClient.get<CategoryDto[]>(ENDPOINT, { params });
    return res.data;
  },

  getById: async (id: number): Promise<CategoryDto> => {
    const res = await apiClient.get<CategoryDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  getBySlug: async (slug: string): Promise<CategoryDto> => {
    const res = await apiClient.get<CategoryDto>(
      `${ENDPOINT}/slug/${encodeURIComponent(slug)}`,
    );
    return res.data;
  },

  create: async (payload: CreateCategoryDto): Promise<CategoryDto> => {
    const res = await apiClient.post<CategoryDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (
    id: number,
    payload: UpdateCategoryDto,
  ): Promise<CategoryDto> => {
    const res = await apiClient.put<CategoryDto>(`${ENDPOINT}/${id}`, payload);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
