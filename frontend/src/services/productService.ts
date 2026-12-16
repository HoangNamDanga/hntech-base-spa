import apiClient from "./apiClient";

export interface ProductDto {
  id: number;
  title: string;
  slug: string;
  sku?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  price: number;
  compareAtPrice?: number | null;
  stockQuantity: number;
  thumbnailUrl?: string | null;
  isFeatured: boolean;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateProductDto {
  title: string;
  slug?: string | null;
  sku?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  price: number;
  compareAtPrice?: number | null;
  stockQuantity?: number;
  thumbnailUrl?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  categoryId: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export type UpdateProductDto = CreateProductDto;

export interface ProductQueryParams {
  keyword?: string;
  categoryId?: number;
  isFeatured?: boolean;
  isActive?: boolean;
}

const ENDPOINT = "/products";

export const productService = {
  getAll: async (params?: ProductQueryParams): Promise<ProductDto[]> => {
    const res = await apiClient.get<ProductDto[]>(ENDPOINT, { params });
    return res.data;
  },

  getById: async (id: number): Promise<ProductDto> => {
    const res = await apiClient.get<ProductDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  getBySlug: async (slug: string): Promise<ProductDto> => {
    const res = await apiClient.get<ProductDto>(`${ENDPOINT}/by-slug/${slug}`);
    return res.data;
  },

  create: async (payload: CreateProductDto): Promise<ProductDto> => {
    const res = await apiClient.post<ProductDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (
    id: number,
    payload: UpdateProductDto,
  ): Promise<ProductDto> => {
    const res = await apiClient.put<ProductDto>(`${ENDPOINT}/${id}`, payload);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
