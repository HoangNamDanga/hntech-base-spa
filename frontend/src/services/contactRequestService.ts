import apiClient from "./apiClient";

export interface ContactRequestDto {
  id: number;
  fullName: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  trafficSource?: string | null;
  utmCampaign?: string | null;
  isProcessed: boolean;
  submittedAt?: string | null;
  createdAt?: string | null;
}

export interface CreateContactRequestDto {
  fullName: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  trafficSource?: string;
  utmCampaign?: string;
}

export interface UpdateContactRequestDto {
  fullName?: string;
  phone?: string;
  email?: string | null;
  subject?: string | null;
  message?: string | null;
  isProcessed: boolean;
}

const ENDPOINT = "/contactrequests";

export const contactRequestService = {
  getAll: async (): Promise<ContactRequestDto[]> => {
    const res = await apiClient.get<ContactRequestDto[]>(ENDPOINT);
    return res.data;
  },

  getById: async (id: number): Promise<ContactRequestDto> => {
    const res = await apiClient.get<ContactRequestDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  create: async (
    payload: CreateContactRequestDto,
  ): Promise<ContactRequestDto> => {
    const res = await apiClient.post<ContactRequestDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (
    id: number,
    payload: UpdateContactRequestDto,
  ): Promise<ContactRequestDto> => {
    const res = await apiClient.put<ContactRequestDto>(
      `${ENDPOINT}/${id}`,
      payload,
    );
    return res.data;
  },

  markProcessed: async (
    id: number,
    isProcessed = true,
  ): Promise<ContactRequestDto> => {
    const res = await apiClient.put<ContactRequestDto>(`${ENDPOINT}/${id}`, {
      isProcessed,
    });
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
