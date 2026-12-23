"use client";

import { useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { notificationKeys } from "@/hooks/useNotifications";
import { NotificationDto } from "@/app/type/notifications/NotificationDto";

interface UseNotificationSignalROptions {
  enabled?: boolean;
  hubUrl?: string;
  getAccessToken?: () => string | null | undefined;
}

function resolveHubUrl(explicitUrl?: string): string {
  if (explicitUrl) return explicitUrl;
  const base = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
  if (!base) return "/hubs/notifications";
  const origin = base.endsWith("/api") ? base.slice(0, -4) : base;
  return `${origin}/hubs/notifications`;
}

export function useNotificationSignalR(
  options?: UseNotificationSignalROptions,
) {
  const enabled = options?.enabled ?? false;
  const hubUrl = resolveHubUrl(options?.hubUrl);
  const getAccessToken = options?.getAccessToken;
  const queryClient = useQueryClient();

  const tokenRef = useRef(getAccessToken);
  tokenRef.current = getAccessToken;

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: () => tokenRef.current?.() ?? "",
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    const handleCreated = (incoming: NotificationDto) => {
      queryClient.setQueriesData<NotificationDto[]>(
        { queryKey: notificationKeys.lists() },
        (old) => {
          if (!old) return incoming.isRead ? [] : [incoming];
          if (old.some((x) => x.id === incoming.id)) return old;

          const next = [incoming, ...old].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime() || b.id - a.id,
          );
          return next.slice(0, 30);
        },
      );
    };

    connection.on("NotificationCreated", handleCreated);

    connection.onreconnected(() => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    });

    let disposed = false;

    const startConnection = async () => {
      try {
        await connection.start();
        if (disposed) {
          await connection.stop();
        }
      } catch {
        // Bỏ qua nếu hub chưa bật; polling trong useNotifications vẫn giữ fallback
      }
    };

    void startConnection();

    return () => {
      disposed = true;
      connection.off("NotificationCreated", handleCreated);
      if (connection.state === signalR.HubConnectionState.Connected) {
        void connection.stop();
      }
    };
  }, [enabled, hubUrl, queryClient]);
}
