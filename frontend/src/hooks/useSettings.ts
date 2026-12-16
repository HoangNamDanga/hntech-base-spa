"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  settingService,
  type CreateSettingDto,
  type SettingDto,
  type UpdateSettingDto,
} from "@/services/settingService";

export const settingKeys = {
  all: ["settings"] as const,
  lists: () => [...settingKeys.all, "list"] as const,
  details: () => [...settingKeys.all, "detail"] as const,
  detailById: (id: number) => [...settingKeys.details(), "id", id] as const,
  detailByKey: (key: string) => [...settingKeys.details(), "key", key] as const,
};

export function useSettingsQuery(
  options?: Omit<UseQueryOptions<SettingDto[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: settingKeys.lists(),
    queryFn: () => settingService.getAll(),
    staleTime: 10 * 60 * 1000,
    ...options,
  });
}

export function useSettingByIdQuery(
  id: number,
  options?: Omit<UseQueryOptions<SettingDto, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: settingKeys.detailById(id),
    queryFn: () => settingService.getById(id),
    enabled: id > 0,
    staleTime: 10 * 60 * 1000,
    ...options,
  });
}

export function useSettingByKeyQuery(
  key: string,
  options?: Omit<UseQueryOptions<SettingDto, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: settingKeys.detailByKey(key),
    queryFn: () => settingService.getByKey(key),
    enabled: Boolean(key.trim()),
    staleTime: 10 * 60 * 1000,
    ...options,
  });
}

export function useCreateSettingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSettingDto) => settingService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: settingKeys.lists() });
      queryClient.setQueryData(settingKeys.detailById(created.id), created);
      if (created.key) {
        queryClient.setQueryData(settingKeys.detailByKey(created.key), created);
      }
    },
  });
}

export function useUpdateSettingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSettingDto }) =>
      settingService.update(id, payload),
    onSuccess: (updated, variables) => {
      queryClient.invalidateQueries({ queryKey: settingKeys.lists() });
      queryClient.setQueryData(settingKeys.detailById(variables.id), updated);
      if (updated.key) {
        queryClient.setQueryData(settingKeys.detailByKey(updated.key), updated);
      }
    },
  });
}

export function useDeleteSettingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => settingService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: settingKeys.lists() });
      queryClient.removeQueries({ queryKey: settingKeys.detailById(id) });
    },
  });
}
