export interface NotificationDto {
  id: number;
  title: string;
  body?: string | null;
  href?: string | null;
  audience?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminNotificationItem {
  id: string;
  serverId?: number;
  title: string;
  body?: string;
  href?: string;
  createdAt: string;
  read: boolean;
}

export interface ExternalNotificationPayload {
  title: string;
  body?: string;
  href?: string;
  createdAt?: string;
}
