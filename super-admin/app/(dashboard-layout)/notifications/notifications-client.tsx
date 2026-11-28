"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/detail-helpers";
import { TablePagination } from "@/components/common/table-pagination";
import { useUrlState } from "@/hooks/use-url-state";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/lib/api/notifications";
import { formatDateTime } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { NotificationItem } from "@/types/notifications";
import { cn } from "@/lib/utils";

function resolveNotificationTarget(item: NotificationItem): string | null {
  const data = item.data;
  if (!data) return null;
  if (typeof data.bookingId === "string") return `/bookings/${data.bookingId}`;
  if (typeof data.issueId === "string") return `/issues/${data.issueId}`;
  if (typeof data.vehicleId === "string") return `/vehicles/${data.vehicleId}`;
  if (typeof data.publisherId === "string") {
    return `/verifications/${data.publisherId}`;
  }
  if (typeof data.userId === "string") return `/users/${data.userId}`;
  return null;
}

export function NotificationsClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage } = useUrlState({ defaultPageSize: 20 });

  const notificationsQuery = useQuery({
    queryKey: [...queryKeys.notifications.list, page],
    queryFn: () => getNotifications(page, 20),
    refetchInterval: 60_000,
  });

  const markReadMutation = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });

  const handleOpenNotification = async (item: NotificationItem) => {
    if (!item.readAt) {
      try {
        await markReadMutation.mutateAsync(item._id);
      } catch {
        // Proceed with navigation even if mark-read fails
      }
    }
    const target = resolveNotificationTarget(item);
    if (target) {
      router.push(target);
    }
  };

  const items = notificationsQuery.data?.items || [];
  const totalItems = notificationsQuery.data?.totalItems || 0;
  const unreadCount =
    notificationsQuery.data?.unreadCount ??
    items.filter((n) => !n.readAt).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            In-app operational alerts and queue updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            isLoading={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
            className="cursor-pointer self-start"
          >
            <CheckCheck className="size-4 mr-1.5" />
            Mark all as read
          </Button>
        )}
      </div>

      {notificationsQuery.isError ? (
        <ErrorState
          message="Unable to load notifications."
          onRetry={() => void notificationsQuery.refetch()}
        />
      ) : notificationsQuery.isLoading ? (
        <Card>
          <CardContent className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={`notif-skel-${i}`} className="h-14 w-full" />
            ))}
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You are all caught up."
        />
      ) : (
        <div className="space-y-3">
          <Card>
            <CardContent className="p-0 divide-y divide-border">
              {items.map((item) => {
                const isUnread = !item.readAt;
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => void handleOpenNotification(item)}
                    className={cn(
                      "w-full text-left px-4 py-3.5 hover:bg-muted/50 transition-colors cursor-pointer flex items-start gap-3",
                      isUnread && "bg-muted/30"
                    )}
                  >
                    <Bell className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm font-medium text-foreground truncate">
                            {item.title}
                          </span>
                          {isUnread && (
                            <Badge variant="default" className="text-[10px]">
                              Unread
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <TablePagination
            page={page}
            pageSize={20}
            totalItems={totalItems}
            onPageChange={setPage}
            isLoading={notificationsQuery.isLoading}
          />
        </div>
      )}
    </div>
  );
}
