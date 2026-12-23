import { NotificationDto } from "@/app/type/notifications/NotificationDto";
import apiClient from "./apiClient";

export interface NotificationQueryParams {
  unreadOnly?: boolean;
  take?: number;
}

interface NotificationListResponse {
  items?: NotificationDto[];
}

const ENDPOINT = "/notifications";

export const notificationService = {
  getAll: async (
    params?: NotificationQueryParams,
  ): Promise<NotificationDto[]> => {
    const res = await apiClient.get<
      NotificationDto[] | NotificationListResponse
    >(ENDPOINT, {
      params: {
        unreadOnly: params?.unreadOnly ?? false,
        take: params?.take ?? 30,
      },
    });

    if (Array.isArray(res.data)) {
      return res.data;
    }

    return Array.isArray(res.data?.items) ? res.data.items : [];
  },

  getById: async (id: number): Promise<NotificationDto> => {
    const res = await apiClient.get<NotificationDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  markAsRead: async (id: number): Promise<void> => {
    await apiClient.post(`${ENDPOINT}/${id}/read`);
  },

  markAllAsRead: async (): Promise<number> => {
    const res = await apiClient.post<{ affected?: number }>(
      `${ENDPOINT}/read-all`,
    );
    return res.data?.affected ?? 0;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
