"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  bannerService,
  type BannerDto,
  type CreateBannerDto,
  type UpdateBannerDto,
} from "@/services/bannerService";

export const bannerKeys = {
  all: ["banners"] as const,
  lists: () => [...bannerKeys.all, "list"] as const,
  details: () => [...bannerKeys.all, "detail"] as const,
  detail: (id: number) => [...bannerKeys.details(), id] as const,
};

export function useBannersQuery(
  options?: Omit<UseQueryOptions<BannerDto[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: bannerKeys.lists(),
    queryFn: () => bannerService.getAll(),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    ...options,
  });
}

export function useBannerByIdQuery(
  id: number,
  options?: Omit<UseQueryOptions<BannerDto, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: bannerKeys.detail(id),
    queryFn: () => bannerService.getById(id),
    enabled: id > 0,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateBannerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBannerDto) => bannerService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bannerKeys.lists() });
    },
  });
}

export function useUpdateBannerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateBannerDto }) =>
      bannerService.update(id, payload),
    onSuccess: (updatedBanner, variables) => {
      queryClient.invalidateQueries({ queryKey: bannerKeys.lists() });
      queryClient.setQueryData(bannerKeys.detail(variables.id), updatedBanner);
    },
  });
}

export function useDeleteBannerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => bannerService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: bannerKeys.lists() });
      queryClient.removeQueries({ queryKey: bannerKeys.detail(id) });
    },
  });
}

// Ở trang Home / Admin (lấy danh sách):
// const { data: banners = [], isLoading } = useBannersQuery();
