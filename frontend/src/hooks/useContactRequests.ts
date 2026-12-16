"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  contactRequestService,
  type ContactRequestDto,
  type CreateContactRequestDto,
  type UpdateContactRequestDto,
} from "@/services/contactRequestService";

export const contactRequestKeys = {
  all: ["contactRequests"] as const,
  lists: () => [...contactRequestKeys.all, "list"] as const,
  details: () => [...contactRequestKeys.all, "detail"] as const,
  detail: (id: number) => [...contactRequestKeys.details(), id] as const,
};

export function useContactRequestsQuery(
  options?: Omit<
    UseQueryOptions<ContactRequestDto[], Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: contactRequestKeys.lists(),
    queryFn: () => contactRequestService.getAll(),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useContactRequestByIdQuery(
  id: number,
  options?: Omit<
    UseQueryOptions<ContactRequestDto, Error>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey: contactRequestKeys.detail(id),
    queryFn: () => contactRequestService.getById(id),
    enabled: id > 0,
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useCreateContactRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateContactRequestDto) =>
      contactRequestService.create(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: contactRequestKeys.lists() });
      queryClient.setQueryData(contactRequestKeys.detail(created.id), created);
    },
  });
}

export function useUpdateContactRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateContactRequestDto;
    }) => contactRequestService.update(id, payload),
    onSuccess: (updated, variables) => {
      queryClient.invalidateQueries({ queryKey: contactRequestKeys.lists() });
      queryClient.setQueryData(
        contactRequestKeys.detail(variables.id),
        updated,
      );
    },
  });
}

export function useMarkContactRequestProcessedMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      isProcessed = true,
    }: {
      id: number;
      isProcessed?: boolean;
    }) => contactRequestService.markProcessed(id, isProcessed),
    onSuccess: (updated, variables) => {
      queryClient.invalidateQueries({ queryKey: contactRequestKeys.lists() });
      queryClient.setQueryData(
        contactRequestKeys.detail(variables.id),
        updated,
      );
    },
  });
}

export function useDeleteContactRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => contactRequestService.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: contactRequestKeys.lists() });
      queryClient.removeQueries({ queryKey: contactRequestKeys.detail(id) });
    },
  });
}
