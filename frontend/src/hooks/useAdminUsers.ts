import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminUserService,
  ChangePasswordPayload,
  UpdateAdminUserRoleDto,
  UserRole,
} from "@/services/adminUserService";

export const ADMIN_USERS_QUERY_KEY = ["admin-users"] as const;

export function useAdminUsersQuery(keyword?: string) {
  return useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, keyword ?? ""],
    queryFn: () => adminUserService.getAll(keyword),
  });
}

export function useUpdateAdminUserRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: UserRole }) =>
      adminUserService.updateRole(id, {
        role,
      } satisfies UpdateAdminUserRoleDto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
    },
  });
}

export function useToggleAdminUserStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => adminUserService.toggleStatus(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
    },
  });
}

export function useAdminChangePasswordMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      adminUserService.changePassword(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
    },
  });
}
