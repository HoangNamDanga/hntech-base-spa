"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CreateOrderDto,
  OrderDto,
  OrderQueryParams,
  orderService,
  UpdateOrderStatusDto,
} from "@/services/orderService";

export const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params?: OrderQueryParams) => [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, "detail"] as const,
  detailById: (id: number) => [...orderKeys.details(), "id", id] as const,
  detailByCode: (orderCode: string) =>
    [...orderKeys.details(), "code", orderCode] as const,
};

export function useOrdersQuery(
  params?: OrderQueryParams,
  options?: { enabled?: boolean },
) {
  return useQuery<OrderDto[]>({
    queryKey: orderKeys.list(params),
    queryFn: () => orderService.getAll(params),
    enabled: options?.enabled ?? true,
  });
}

export function useOrderByIdQuery(id: number, options?: { enabled?: boolean }) {
  return useQuery<OrderDto>({
    queryKey: orderKeys.detailById(id),
    queryFn: () => orderService.getById(id),
    enabled: (options?.enabled ?? true) && id > 0,
  });
}

export function useOrderByOrderCodeQuery(
  orderCode: string,
  options?: { enabled?: boolean },
) {
  const normalizedCode = orderCode.trim();
  return useQuery<OrderDto>({
    queryKey: orderKeys.detailByCode(normalizedCode),
    queryFn: () => orderService.getByOrderCode(normalizedCode),
    enabled: (options?.enabled ?? true) && Boolean(normalizedCode),
  });
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrderDto) => orderService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      if (created?.orderCode) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.detailByCode(created.orderCode),
        });
      }
    },
  });
}

export function useUpdateOrderStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateOrderStatusDto;
    }) => orderService.updateStatus(id, payload),
    onSuccess: (updated, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detailById(id) });
      if (updated?.orderCode) {
        queryClient.invalidateQueries({
          queryKey: orderKeys.detailByCode(updated.orderCode),
        });
      }
    },
  });
}

export function useCancelOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => orderService.cancel(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detailById(id) });
    },
  });
}
