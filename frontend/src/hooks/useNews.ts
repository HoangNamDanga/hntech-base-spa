"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  newsService,
  type CreateNewsDto,
  type NewsDto,
  type UpdateNewsDto,
} from "@/services/newsService";

export const newsKeys = {
  all: ["news"] as const,
  lists: () => [...newsKeys.all, "list"] as const,
  details: () => [...newsKeys.all, "detail"] as const,
  detailById: (id: number) => [...newsKeys.details(), "id", id] as const,
  detailBySlug: (slug: string) =>
    [...newsKeys.details(), "slug", slug] as const,
};

export function useNewsQuery(
  options?: Omit<UseQueryOptions<NewsDto[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: newsKeys.lists(),
    queryFn: () => newsService.getAll(),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useNewsByIdQuery(
  id: number,
  options?: Omit<UseQueryOptions<NewsDto, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: newsKeys.detailById(id),
    queryFn: () => newsService.getById(id),
    enabled: id > 0,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useNewsBySlugQuery(
  slug: string,
  options?: Omit<UseQueryOptions<NewsDto, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: newsKeys.detailBySlug(slug),
    queryFn: () => newsService.getBySlug(slug),
    enabled: Boolean(slug.trim()),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateNewsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateNewsDto) => newsService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: newsKeys.lists() });
      queryClient.setQueryData(newsKeys.detailById(created.id), created);
      if (created.slug) {
        queryClient.setQueryData(newsKeys.detailBySlug(created.slug), created);
      }
    },
  });
}

export function useUpdateNewsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateNewsDto }) =>
      newsService.update(id, payload),
    onSuccess: (updated, variables) => {
      queryClient.invalidateQueries({ queryKey: newsKeys.lists() });
      queryClient.setQueryData(newsKeys.detailById(variables.id), updated);
      if (updated.slug) {
        queryClient.setQueryData(newsKeys.detailBySlug(updated.slug), updated);
      }
    },
  });
}

export function useDeleteNewsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => newsService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: newsKeys.lists() });
      queryClient.removeQueries({ queryKey: newsKeys.detailById(id) });
    },
  });
}
