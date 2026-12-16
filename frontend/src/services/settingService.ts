import apiClient from "./apiClient";

export interface SettingDto {
  id: number;
  key: string;
  value: string;
}

export interface CreateSettingDto {
  key: string;
  value: string;
}

export type UpdateSettingDto = CreateSettingDto;

const ENDPOINT = "/settings";

export const settingService = {
  getAll: async (): Promise<SettingDto[]> => {
    const res = await apiClient.get<SettingDto[]>(ENDPOINT);
    return res.data;
  },

  getById: async (id: number): Promise<SettingDto> => {
    const res = await apiClient.get<SettingDto>(`${ENDPOINT}/${id}`);
    return res.data;
  },

  getByKey: async (key: string): Promise<SettingDto> => {
    const res = await apiClient.get<SettingDto>(
      `${ENDPOINT}/key/${encodeURIComponent(key)}`,
    );
    return res.data;
  },

  create: async (payload: CreateSettingDto): Promise<SettingDto> => {
    const res = await apiClient.post<SettingDto>(ENDPOINT, payload);
    return res.data;
  },

  update: async (
    id: number,
    payload: UpdateSettingDto,
  ): Promise<SettingDto> => {
    const res = await apiClient.put<SettingDto>(`${ENDPOINT}/${id}`, payload);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};
