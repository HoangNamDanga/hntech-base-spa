import apiClient from "./apiClient";
import { MessageResponse } from "./authService";

export type UserRole = "Admin" | "User";

export interface AdminUserDto {
  id: number;
  username: string;
  email: string;
  phoneNumber?: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface UpdateAdminUserRoleDto {
  role: UserRole;
}

export interface ChangePasswordPayload {
  currentPassword?: string;
  newPassword: string;
  targetUserId?: number;
}

export interface AdminUserActionResponse {
  message: string;
}

const ENDPOINT = "/admin/users";

export const adminUserService = {
  getAll: async (keyword?: string): Promise<AdminUserDto[]> => {
    const res = await apiClient.get<AdminUserDto[]>(ENDPOINT, {
      params: keyword?.trim() ? { keyword: keyword.trim() } : undefined,
    });
    return res.data;
  },

  changePassword: async (
    payload: ChangePasswordPayload,
  ): Promise<MessageResponse> => {
    const res = await apiClient.post<MessageResponse>(
      `${ENDPOINT}/change-password`,
      payload,
    );
    return res.data;
  },

  updateRole: async (
    id: number,
    payload: UpdateAdminUserRoleDto,
  ): Promise<AdminUserActionResponse> => {
    const res = await apiClient.patch<AdminUserActionResponse>(
      `${ENDPOINT}/${id}/role`,
      payload,
    );
    return res.data;
  },

  toggleStatus: async (id: number): Promise<AdminUserActionResponse> => {
    const res = await apiClient.patch<AdminUserActionResponse>(
      `${ENDPOINT}/${id}/toggle-status`,
    );
    return res.data;
  },
};
