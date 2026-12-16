"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CreateProductDto,
  ProductDto,
  ProductQueryParams,
  productService,
  UpdateProductDto,
} from "@/services/productService";

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params?: ProductQueryParams) =>
    [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detailById: (id: number) => [...productKeys.details(), "id", id] as const,
  detailBySlug: (slug: string) =>
    [...productKeys.details(), "slug", slug] as const,
};

export function useProductsQuery(
  params?: ProductQueryParams,
  options?: { enabled?: boolean },
) {
  return useQuery<ProductDto[]>({
    queryKey: productKeys.list(params),
    queryFn: () => productService.getAll(params),
    enabled: options?.enabled ?? true,
  });
}

export function useProductByIdQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  return useQuery<ProductDto>({
    queryKey: productKeys.detailById(id),
    queryFn: () => productService.getById(id),
    enabled: (options?.enabled ?? true) && id > 0,
  });
}

export function useProductBySlugQuery(
  slug: string,
  options?: { enabled?: boolean },
) {
  const normalizedSlug = slug.trim();
  return useQuery<ProductDto>({
    queryKey: productKeys.detailBySlug(normalizedSlug),
    queryFn: () => productService.getBySlug(normalizedSlug),
    enabled: (options?.enabled ?? true) && Boolean(normalizedSlug),
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProductDto) => productService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateProductDto }) =>
      productService.update(id, payload),
    onSuccess: (updated, { id }) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: productKeys.detailById(id) });
      if (updated?.slug) {
        queryClient.invalidateQueries({
          queryKey: productKeys.detailBySlug(updated.slug),
        });
      }
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => productService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.removeQueries({ queryKey: productKeys.detailById(id) });
    },
  });
}
