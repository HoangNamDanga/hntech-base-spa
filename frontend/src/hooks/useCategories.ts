"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  categoryService,
  type CategoryDto,
  type CategoryQueryParams,
  type CreateCategoryDto,
  type UpdateCategoryDto,
} from "@/services/categoryService";

export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
  list: (params?: CategoryQueryParams) =>
    [...categoryKeys.lists(), params ?? {}] as const,
  details: () => [...categoryKeys.all, "detail"] as const,
  detailById: (id: number) => [...categoryKeys.details(), "id", id] as const,
  detailBySlug: (slug: string) =>
    [...categoryKeys.details(), "slug", slug] as const,
};

export function useCategoriesQuery(
  params?: CategoryQueryParams,
  options?: Omit<UseQueryOptions<CategoryDto[], Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoryService.getAll(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCategoryByIdQuery(
  id: number,
  options?: Omit<UseQueryOptions<CategoryDto, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: categoryKeys.detailById(id),
    queryFn: () => categoryService.getById(id),
    enabled: id > 0,
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCategoryBySlugQuery(
  slug: string,
  options?: Omit<UseQueryOptions<CategoryDto, Error>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey: categoryKeys.detailBySlug(slug),
    queryFn: () => categoryService.getBySlug(slug),
    enabled: Boolean(slug.trim()),
    staleTime: 5 * 60 * 1000,
    ...options,
  });
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCategoryDto) => categoryService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.setQueryData(categoryKeys.detailById(created.id), created);
      if (created.slug) {
        queryClient.setQueryData(
          categoryKeys.detailBySlug(created.slug),
          created,
        );
      }
    },
  });
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateCategoryDto }) =>
      categoryService.update(id, payload),
    onSuccess: (updated, variables) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.setQueryData(categoryKeys.detailById(variables.id), updated);
      if (updated.slug) {
        queryClient.setQueryData(
          categoryKeys.detailBySlug(updated.slug),
          updated,
        );
      }
    },
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => categoryService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      queryClient.removeQueries({ queryKey: categoryKeys.detailById(id) });
    },
  });
}
