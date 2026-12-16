import apiClient from "./apiClient";

export interface ServiceItemDto {
  id: number;
  categoryId: number;
  categoryTitle: string;
  title: string;
  slug: string;
  itemType: string;
  shortDescription?: string | null;
  content: string;
  imageUrl?: string | null;
  price?: number | null;
  discountPrice?: number | null;
  durationOrUnit?: string | null;
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export interface CreateServiceItemDto {
  categoryId: number;
  title: string;
  slug: string;
  itemType?: string;
  shortDescription?: string | null;
  content: string;
  imageUrl?: string | null;
  price?: number | null;
  discountPrice?: number | null;
  durationOrUnit?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  displayOrder?: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export type UpdateServiceItemDto = CreateServiceItemDto;

export interface ServiceItemQueryParams {
  categoryId?: number;
  categorySlug?: string;
  itemType?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  search?: string;
}

const ENDPOINT = "/serviceitems";

export const serviceItemService = {
  getList: async (
    params?: ServiceItemQueryParams,
  ): Promise<ServiceItemDto[]> => {
    const res = await apiClient.get<ServiceItemDto[]>(ENDPOINT, { params });
    return res.data;
  },

  getById: async (id: number): Promise<ServiceItemDto> => {
    const res = await apiClient.get<ServiceItemDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  getBySlug: async (slug: string): Promise<ServiceItemDto> => {
    const res = await apiClient.get<ServiceItemDto>(
      `${ENDPOINT}/slug/${encodeURIComponent(slug)}`,
    );
    return res.data;
  },

  create: async (payload: CreateServiceItemDto): Promise<ServiceItemDto> => {
    const res = await apiClient.post<ServiceItemDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (
    id: number,
    payload: UpdateServiceItemDto,
  ): Promise<ServiceItemDto> => {
    const res = await apiClient.put<ServiceItemDto>(
      `${ENDPOINT}/${id}`,
      payload,
    );
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
