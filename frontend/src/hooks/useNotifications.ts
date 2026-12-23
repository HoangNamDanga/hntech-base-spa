import { NotificationDto } from "@/app/type/notifications/NotificationDto";
import { notificationService } from "@/services/notificationService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationKeys.all, "list"] as const,
  list: (unreadOnly: boolean, take: number) =>
    [...notificationKeys.lists(), { unreadOnly, take }] as const,
  detail: (id: number) => [...notificationKeys.all, "detail", id] as const,
};

function sortNotifications(list: NotificationDto[], unreadOnly: boolean) {
  const sorted = [...list].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
      b.id - a.id,
  );
  return unreadOnly ? sorted.filter((item) => !item.isRead) : sorted;
}

export function useNotifications(options?: {
  unreadOnly?: boolean;
  take?: number;
  pollIntervalMs?: number;
  enabled?: boolean;
}) {
  const unreadOnly = options?.unreadOnly ?? false;
  const take = options?.take ?? 30;
  const pollIntervalMs = options?.pollIntervalMs ?? 60000;
  const enabled = options?.enabled ?? true;
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: notificationKeys.list(unreadOnly, take),
    queryFn: async () => {
      const data = await notificationService.getAll({ unreadOnly, take });
      return sortNotifications(data, unreadOnly);
    },
    enabled,
    refetchInterval: enabled ? pollIntervalMs : false,
    refetchIntervalInBackground: false,
  });

  const invalidateNotifications = () => {
    void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
  };

  const markAsReadMutation = useMutation({
    mutationFn: (id: number) => notificationService.markAsRead(id),
    onSuccess: invalidateNotifications,
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: invalidateNotifications,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => notificationService.delete(id),
    onSuccess: invalidateNotifications,
  });

  const notifications = query.data ?? [];
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return {
    ...query,
    notifications,
    unreadCount,
    markAsRead: markAsReadMutation.mutateAsync,
    markAllAsRead: markAllAsReadMutation.mutateAsync,
    deleteNotification: deleteMutation.mutateAsync,
    isMarkingAsRead: markAsReadMutation.isPending,
    isMarkingAllAsRead: markAllAsReadMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

export function useNotificationDetail(id?: number) {
  const query = useQuery({
    queryKey: notificationKeys.detail(id ?? 0),
    queryFn: () => notificationService.getById(id!),
    enabled: Boolean(id),
  });

  return {
    ...query,
    notification: query.data ?? null,
  };
}
