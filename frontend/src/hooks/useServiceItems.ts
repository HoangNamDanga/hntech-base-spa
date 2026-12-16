"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  serviceItemService,
  type CreateServiceItemDto,
  type ServiceItemDto,
  type ServiceItemQueryParams,
  type UpdateServiceItemDto,
} from "@/services/serviceItemService";

export const serviceItemKeys = {
  all: ["serviceItems"] as const,
  lists: () => [...serviceItemKeys.all, "list"] as const,
  list: (params?: ServiceItemQueryParams) =>
    [...serviceItemKeys.lists(), params ?? {}] as const,
  details: () => [...serviceItemKeys.all, "detail"] as const,
  detailById: (id: number) => [...serviceItemKeys.details(), "id", id] as const,
  detailBySlug: (slug: string) =>
    [...serviceItemKeys.details(), "slug", slug] as const,
};

export function useServiceItemsQuery(
  params?: ServiceItemQueryParams,
  options?: Omit<
    UseQueryOptions<ServiceItemDto[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: serviceItemKeys.list(params),
    queryFn: () => serviceItemService.getList(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useServiceItemByIdQuery(
  id: number,
  options?: Omit<
    UseQueryOptions<ServiceItemDto, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: serviceItemKeys.detailById(id),
    queryFn: () => serviceItemService.getById(id),
    enabled: id > 0,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useServiceItemBySlugQuery(
  slug?: string,
  options?: Omit<
    UseQueryOptions<ServiceItemDto, Error>,
    "queryKey" | "queryFn"
  >,
) {
  const normalizedSlug = typeof slug === "string" ? slug.trim() : "";

  return useQuery({
    queryKey: serviceItemKeys.detailBySlug(normalizedSlug),
    queryFn: () => serviceItemService.getBySlug(normalizedSlug),
    enabled: Boolean(normalizedSlug),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateServiceItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateServiceItemDto) =>
      serviceItemService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: serviceItemKeys.lists() });
      queryClient.setQueryData(serviceItemKeys.detailById(created.id), created);
      if (created.slug) {
        queryClient.setQueryData(
          serviceItemKeys.detailBySlug(created.slug),
          created,
        );
      }
    },
  });
}

export function useUpdateServiceItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateServiceItemDto;
    }) => serviceItemService.update(id, payload),
    onSuccess: (updated, variables) => {
      queryClient.invalidateQueries({ queryKey: serviceItemKeys.lists() });
      queryClient.setQueryData(
        serviceItemKeys.detailById(variables.id),
        updated,
      );
      if (updated.slug) {
        queryClient.setQueryData(
          serviceItemKeys.detailBySlug(updated.slug),
          updated,
        );
      }
    },
  });
}

export function useDeleteServiceItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => serviceItemService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: serviceItemKeys.lists() });
      queryClient.removeQueries({ queryKey: serviceItemKeys.detailById(id) });
    },
  });
}
